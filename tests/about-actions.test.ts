import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    requireOwner: vi.fn(),
    revalidatePath: vi.fn(),
    redirect: vi.fn(),
    deleteCredentialById: vi.fn(),
    insertCredential: vi.fn(),
    updateCredentialById: vi.fn(),
    deleteMilestoneById: vi.fn(),
    insertMilestone: vi.fn(),
    updateMilestoneById: vi.fn(),
}));

vi.mock("@/lib/auth/owner", () => ({
    requireOwner: mocks.requireOwner,
}));

vi.mock("next/cache", () => ({
    revalidatePath: mocks.revalidatePath,
}));

vi.mock("next/navigation", () => ({
    redirect: mocks.redirect,
}));

vi.mock("@/lib/db/models/credentials-model", () => ({
    deleteCredentialById: mocks.deleteCredentialById,
    insertCredential: mocks.insertCredential,
    updateCredentialById: mocks.updateCredentialById,
}));

vi.mock("@/lib/db/models/milestones-model", () => ({
    deleteMilestoneById: mocks.deleteMilestoneById,
    insertMilestone: mocks.insertMilestone,
    updateMilestoneById: mocks.updateMilestoneById,
}));

import { deleteAbout, saveAbout } from "@/lib/actions/about-actions";

function credentialForm() {
    const form = new FormData();
    form.set("name", "AWS Certified Developer");
    form.set("type", "certificate");
    form.set("completed", "on");
    form.set("completedDate", "12/25/2025");
    form.set("expectedDate", "");
    form.set("milestoneId", "aws-developer");
    return form;
}

function milestoneForm() {
    const form = new FormData();
    form.set("title", "Web Development");
    form.set("milestoneId", "web-development");
    form.set("courseName", "WDD 430");
    form.set("certificationName", "");
    form.set("description", "Build full-stack applications.");
    form.set("keyWords", "Next.js, PostgreSQL");
    form.set("projectLink", "/projects/wdd430");
    form.set("milestoneType", "course");
    form.set("completionDate", "12/25/2025");
    return form;
}

describe("about server actions", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.requireOwner.mockResolvedValue(undefined);
    });

    it("requires owner authorization", async () => {
        mocks.requireOwner.mockRejectedValue(new Error("Not authenticated"));

        await expect(
            saveAbout("credential", null, { errors: [] }, credentialForm())
        ).rejects.toThrow("Not authenticated");
        await expect(deleteAbout("credential", 1)).rejects.toThrow(
            "Not authenticated"
        );
    });

    it("creates and updates credentials", async () => {
        mocks.insertCredential.mockResolvedValue(undefined);
        await saveAbout("credential", null, { errors: [] }, credentialForm());
        expect(mocks.insertCredential).toHaveBeenCalledOnce();

        mocks.updateCredentialById.mockResolvedValue(true);
        await saveAbout("credential", "1", { errors: [] }, credentialForm());
        expect(mocks.updateCredentialById).toHaveBeenCalledWith(
            1,
            expect.any(Object)
        );
    });

    it("creates and updates milestones", async () => {
        mocks.insertMilestone.mockResolvedValue(undefined);
        await saveAbout("milestone", null, { errors: [] }, milestoneForm());
        expect(mocks.insertMilestone).toHaveBeenCalledOnce();

        mocks.updateMilestoneById.mockResolvedValue(true);
        await saveAbout("milestone", "1", { errors: [] }, milestoneForm());
        expect(mocks.updateMilestoneById).toHaveBeenCalledWith(
            1,
            expect.any(Object)
        );
    });

    it("returns validation and missing-update errors", async () => {
        const invalidId = await saveAbout(
            "credential",
            "abc",
            { errors: [] },
            credentialForm()
        );
        expect(invalidId.errors).toContain("Invalid ID.");

        const invalidForm = await saveAbout(
            "credential",
            null,
            { errors: [] },
            new FormData()
        );
        expect(
            invalidForm.errors.length +
            Object.values(invalidForm.fieldErrors ?? {}).flat().length
        ).toBeGreaterThan(0);

        mocks.updateCredentialById.mockResolvedValue(false);
        const missing = await saveAbout(
            "credential",
            "1",
            { errors: [] },
            credentialForm()
        );
        expect(missing.errors).toContain("Credential not found.");

        mocks.updateMilestoneById.mockResolvedValue(false);
        const missingMilestone = await saveAbout(
            "milestone",
            "1",
            { errors: [] },
            milestoneForm()
        );
        expect(missingMilestone.errors).toContain("Milestone not found.");
    });

    it("returns a safe error for database failures", async () => {
        mocks.insertCredential.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

        const result = await saveAbout(
            "credential",
            null,
            { errors: [] },
            credentialForm()
        );

        expect(result.errors).toContain("Unable to save. Please try again.");
        errorSpy.mockRestore();
    });

    it("deletes credentials and milestones and handles invalid and missing cases", async () => {
        mocks.deleteCredentialById.mockResolvedValue(true);
        await expect(deleteAbout("credential", 1)).resolves.toBeUndefined();

        mocks.deleteMilestoneById.mockResolvedValue(true);
        await expect(deleteAbout("milestone", 2)).resolves.toBeUndefined();

        await expect(deleteAbout("credential", 0)).rejects.toThrow("Invalid ID.");

        mocks.deleteCredentialById.mockResolvedValue(false);
        await expect(deleteAbout("credential", 3)).rejects.toThrow("Item not found.");

        mocks.deleteCredentialById.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
        await expect(deleteAbout("credential", 4)).rejects.toThrow(
            "Unable to delete. Please try again."
        );
        errorSpy.mockRestore();
    });
});
