import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    getAllMilestones: vi.fn(),
    isOwner: vi.fn(),
}));

vi.mock("@/lib/auth/owner", () => ({
    isOwner: mocks.isOwner,
}));

vi.mock("@/lib/db/models/milestones-model", () => ({
    getAllMilestones: mocks.getAllMilestones,
    getMilestoneById: vi.fn(),
    insertMilestone: vi.fn(),
    updateMilestoneById: vi.fn(),
    deleteMilestoneById: vi.fn(),
}));

import { getMilestones } from "@/lib/db/controllers/milestones-controller";

function request(path: string) {
    return { url: `http://localhost${path}` } as Request & { url: string };
}

describe("getMilestones", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("gets all milestones and filters by valid type", async () => {
        mocks.getAllMilestones.mockResolvedValue([]);

        const all = await getMilestones(request("/api/milestones") as never);
        expect(all.status).toBe(200);
        expect(mocks.getAllMilestones).toHaveBeenCalledWith(null);

        await getMilestones(request("/api/milestones?type=course") as never);
        expect(mocks.getAllMilestones).toHaveBeenCalledWith("course");

        await getMilestones(request("/api/milestones?type=certification") as never);
        expect(mocks.getAllMilestones).toHaveBeenCalledWith("certification");

        await getMilestones(request("/api/milestones?type=degree") as never);
        expect(mocks.getAllMilestones).toHaveBeenCalledWith("degree");
    });

    it("rejects an invalid type", async () => {
        const response = await getMilestones(
            request("/api/milestones?type=project") as never
        );
        expect(response.status).toBe(400);
        expect(mocks.getAllMilestones).not.toHaveBeenCalled();
    });

    it("returns 500 for database errors", async () => {
        mocks.getAllMilestones.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

        const response = await getMilestones(
            request("/api/milestones") as never
        );

        expect(response.status).toBe(500);
        await expect(response.json()).resolves.toEqual({
            error: "Failed to load milestones",
        });
        errorSpy.mockRestore();
    });
});
