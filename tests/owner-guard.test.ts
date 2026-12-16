import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    requirePageOwner: vi.fn(),
}));

vi.mock("@/lib/auth/owner", () => ({
    requirePageOwner: mocks.requirePageOwner,
}));

import OwnerGuard from "@/components/auth/OwnerGuard";

describe("owner page guard", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("waits for authorization before returning protected content", async () => {
        let authorize: () => void = () => {};
        mocks.requirePageOwner.mockReturnValue(new Promise<void>((resolve) => {
            authorize = resolve;
        }));
        const content = OwnerGuard({ children: "protected content" });
        const result = vi.fn();
        void content.then(result);
        await Promise.resolve();
        expect(result).not.toHaveBeenCalled();

        authorize();
        await expect(content).resolves.toBe("protected content");
    });

    it("does not return protected content when authorization fails", async () => {
        mocks.requirePageOwner.mockRejectedValue(new Error("redirect"));
        await expect(OwnerGuard({ children: "protected content" })).rejects.toThrow("redirect");
    });
});
