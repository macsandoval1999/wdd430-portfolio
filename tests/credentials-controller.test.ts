import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    getAllCredentials: vi.fn(),
    getCredentialById: vi.fn(),
    insertCredential: vi.fn(),
    updateCredentialById: vi.fn(),
    deleteCredentialById: vi.fn(),
    isOwner: vi.fn(),
}));

vi.mock("@/lib/db/models/credentials-model", () => ({
    getAllCredentials: mocks.getAllCredentials,
    getCredentialById: mocks.getCredentialById,
    insertCredential: mocks.insertCredential,
    updateCredentialById: mocks.updateCredentialById,
    deleteCredentialById: mocks.deleteCredentialById,
}));

vi.mock("@/lib/auth/owner", () => ({
    isOwner: mocks.isOwner,
}));

import { getCredentials } from "@/lib/db/controllers/credentials-controller";

describe("getCredentials", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns all credentials", async () => {
        const credentials = [{ id: 1, name: "Certificate", type: "certificate" }];
        mocks.getAllCredentials.mockResolvedValue(credentials);

        const response = await getCredentials();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual(credentials);
        expect(mocks.getAllCredentials).toHaveBeenCalledOnce();
    });

    it("returns 500 when loading credentials fails", async () => {
        mocks.getAllCredentials.mockRejectedValue(new Error("database unavailable"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

        const response = await getCredentials();

        expect(response.status).toBe(500);
        await expect(response.json()).resolves.toEqual({
            error: "Failed to load credentials",
        });
        errorSpy.mockRestore();
    });
});
