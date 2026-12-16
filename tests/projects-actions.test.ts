import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    requireOwner: vi.fn(),
    revalidatePath: vi.fn(),
    redirect: vi.fn(),
    deleteProjectById: vi.fn(),
    insertProject: vi.fn(),
    updateProjectById: vi.fn(),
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

vi.mock("@/lib/db/models/projects-models", () => ({
    deleteProjectById: mocks.deleteProjectById,
    insertProject: mocks.insertProject,
    updateProjectById: mocks.updateProjectById,
}));

import {
    createProject,
    deleteProject,
    updateProject,
} from "@/lib/actions/projects-actions";

function projectForm() {
    const form = new FormData();
    form.set("title", "Portfolio");
    form.set("description", "A full-stack portfolio application.");
    form.set("type", "school");
    form.set("technologies", "Next.js, PostgreSQL");
    form.set("website", "https://example.com");
    form.set("repository", "https://github.com/example/portfolio");
    form.set("course", "WDD 430");
    form.set("lastUpdated", "12/25/2025");
    return form;
}

describe("project server actions", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.requireOwner.mockResolvedValue(undefined);
    });

    it("requires owner authorization before create, update, and delete", async () => {
        mocks.requireOwner.mockRejectedValue(new Error("Not authenticated"));

        await expect(createProject({ errors: [] }, projectForm())).rejects.toThrow(
            "Not authenticated"
        );
        await expect(updateProject("1", { errors: [] }, projectForm())).rejects.toThrow(
            "Not authenticated"
        );
        await expect(deleteProject("1")).rejects.toThrow("Not authenticated");
    });

    it("creates a valid project", async () => {
        mocks.insertProject.mockResolvedValue(undefined);

        await createProject({ errors: [] }, projectForm());

        expect(mocks.insertProject).toHaveBeenCalledOnce();
        expect(mocks.revalidatePath).toHaveBeenCalled();
        expect(mocks.redirect).toHaveBeenCalledWith("/dashboard");
    });

    it("returns form validation and database errors for create", async () => {
        const invalid = await createProject(
            { errors: [] },
            new FormData()
        );
        expect(
            invalid.errors.length +
            Object.values(invalid.fieldErrors ?? {}).flat().length
        ).toBeGreaterThan(0);
        expect(mocks.insertProject).not.toHaveBeenCalled();

        mocks.insertProject.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const failed = await createProject({ errors: [] }, projectForm());
        expect(failed.errors).toContain("Unable to save the project. Please try again.");
        errorSpy.mockRestore();
    });

    it("updates a valid project and handles invalid IDs, missing projects, and database errors", async () => {
        mocks.updateProjectById.mockResolvedValue(true);
        await updateProject("1", { errors: [] }, projectForm());
        expect(mocks.updateProjectById).toHaveBeenCalledWith(1, expect.any(Object));

        const invalidId = await updateProject("abc", { errors: [] }, projectForm());
        expect(invalidId.errors).toContain("Invalid project ID.");

        mocks.updateProjectById.mockResolvedValue(false);
        const missing = await updateProject("2", { errors: [] }, projectForm());
        expect(missing.errors).toContain("This project no longer exists.");

        mocks.updateProjectById.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const failed = await updateProject("3", { errors: [] }, projectForm());
        expect(failed.errors).toContain("Unable to update the project. Please try again.");
        errorSpy.mockRestore();
    });

    it("deletes projects and handles invalid, missing, and database-error cases", async () => {
        await expect(deleteProject("0")).rejects.toThrow("Invalid project ID.");

        mocks.deleteProjectById.mockResolvedValue(false);
        await expect(deleteProject("2")).rejects.toThrow("This project no longer exists.");

        mocks.deleteProjectById.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
        await expect(deleteProject("3")).rejects.toThrow(
            "Unable to delete the project. Please try again."
        );
        errorSpy.mockRestore();

        mocks.deleteProjectById.mockResolvedValue(true);
        await expect(deleteProject("1")).resolves.toBeUndefined();
        expect(mocks.revalidatePath).toHaveBeenCalled();
    });
});
