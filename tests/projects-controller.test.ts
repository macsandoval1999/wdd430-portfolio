import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    isOwner: vi.fn(),
    deleteProjectById: vi.fn(),
    getAllProjects: vi.fn(),
    getFilteredProjects: vi.fn(),
    getProjectById: vi.fn(),
    getProjectsPageCount: vi.fn(),
    insertProject: vi.fn(),
    updateProjectById: vi.fn(),
}));

vi.mock("@/lib/auth/owner", () => ({
    isOwner: mocks.isOwner,
}));

vi.mock("@/lib/db/models/projects-models", () => ({
    deleteProjectById: mocks.deleteProjectById,
    getAllProjects: mocks.getAllProjects,
    getFilteredProjects: mocks.getFilteredProjects,
    getProjectById: mocks.getProjectById,
    getProjectsPageCount: mocks.getProjectsPageCount,
    insertProject: mocks.insertProject,
    updateProjectById: mocks.updateProjectById,
}));

import {
    createProject,
    deleteProject,
    getProject,
    getProjects,
    updateProject,
} from "@/lib/db/controllers/projects-controller";

const validProject = {
    title: "Portfolio",
    description: "A full-stack portfolio application.",
    type: "school",
    technologies: "Next.js, PostgreSQL",
    website: "https://example.com",
    repository: "https://github.com/example/portfolio",
    course: "WDD 430",
    lastUpdated: "12/25/2025",
};

function request(path: string, method = "GET", body?: unknown) {
    const headers: Record<string, string> = {};
    let encodedBody: string | undefined;
    if (body !== undefined) {
        headers["content-type"] = "application/json";
        encodedBody = JSON.stringify(body);
    }
    return new NextRequest(`http://localhost${path}`, { method, headers, body: encodedBody });
}

describe("projects controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.isOwner.mockResolvedValue(true);
    });

    it("gets all projects and filters by type", async () => {
        mocks.getAllProjects.mockResolvedValue([]);

        const all = await getProjects(request("/api/projects"));
        expect(all.status).toBe(200);
        expect(mocks.getAllProjects).toHaveBeenCalledWith(null);

        await getProjects(request("/api/projects?type=opensource"));
        expect(mocks.getAllProjects).toHaveBeenCalledWith("opensource");
    });

    it("rejects invalid project types and filters", async () => {
        const invalidType = await getProjects(request("/api/projects?type=personal"));
        expect(invalidType.status).toBe(400);

        const invalidPage = await getProjects(request("/api/projects?page=0"));
        expect(invalidPage.status).toBe(400);

        const invalidSort = await getProjects(request("/api/projects?page=1&sort=other"));
        expect(invalidSort.status).toBe(400);
    });

    it("gets paginated projects and clamps the current page", async () => {
        mocks.getProjectsPageCount.mockResolvedValue(3);
        mocks.getFilteredProjects.mockResolvedValue([{ id: 1, title: "Project" }]);

        const response = await getProjects(
            request("/api/projects?page=20&type=school&sort=title&order=asc&query=Next")
        );

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            projects: [{ id: 1, title: "Project" }],
            totalPages: 3,
            currentPage: 3,
        });
    });

    it("returns 500 when loading projects fails", async () => {
        mocks.getAllProjects.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

        const response = await getProjects(request("/api/projects"));

        expect(response.status).toBe(500);
        errorSpy.mockRestore();
    });

    it("creates a valid project", async () => {
        mocks.insertProject.mockResolvedValue(undefined);

        const response = await createProject(request("/api/projects", "POST", validProject));

        expect(response.status).toBe(201);
        expect(mocks.insertProject).toHaveBeenCalledWith(validProject);
    });

    it("rejects unauthorized, non-JSON, invalid JSON, and invalid project bodies", async () => {
        mocks.isOwner.mockResolvedValue(false);
        const unauthorized = await createProject(
            request("/api/projects", "POST", validProject)
        );
        expect(unauthorized.status).toBe(401);

        mocks.isOwner.mockResolvedValue(true);
        const wrongType = new NextRequest("http://localhost/api/projects", {
            method: "POST",
            headers: { "content-type": "text/plain" },
            body: "text",
        });
        expect((await createProject(wrongType)).status).toBe(415);

        const invalidJson = new NextRequest("http://localhost/api/projects", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: "{",
        });
        expect((await createProject(invalidJson)).status).toBe(400);

        const invalidBody = await createProject(
            request("/api/projects", "POST", { ...validProject, title: "A" })
        );
        expect(invalidBody.status).toBe(400);
    });

    it("returns 500 when project creation fails", async () => {
        mocks.insertProject.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

        const response = await createProject(
            request("/api/projects", "POST", validProject)
        );

        expect(response.status).toBe(500);
        errorSpy.mockRestore();
    });

    it("returns a safe error when a write request body cannot be read", async () => {
        const createRequest = request("/api/projects", "POST", validProject);
        const updateRequest = request("/api/projects/1", "PUT", validProject);
        vi.spyOn(createRequest, "json").mockRejectedValue(new Error("stream failure"));
        vi.spyOn(updateRequest, "json").mockRejectedValue(new Error("stream failure"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

        const created = await createProject(createRequest);
        const updated = await updateProject(updateRequest, {
            params: Promise.resolve({ id: "1" }),
        });

        expect(created.status).toBe(500);
        expect(updated.status).toBe(500);
        await expect(created.json()).resolves.toEqual({ error: "Failed to read request body." });
        await expect(updated.json()).resolves.toEqual({ error: "Failed to read request body." });
        expect(mocks.insertProject).not.toHaveBeenCalled();
        expect(mocks.updateProjectById).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });

    it("gets projects by ID and handles invalid and missing IDs", async () => {
        mocks.getProjectById.mockResolvedValue({ id: 1, title: "Portfolio" });
        const found = await getProject(request("/api/projects/1"), {
            params: Promise.resolve({ id: "1" }),
        });
        expect(found.status).toBe(200);

        const invalid = await getProject(request("/api/projects/abc"), {
            params: Promise.resolve({ id: "abc" }),
        });
        expect(invalid.status).toBe(400);

        mocks.getProjectById.mockResolvedValue(null);
        const missing = await getProject(request("/api/projects/2"), {
            params: Promise.resolve({ id: "2" }),
        });
        expect(missing.status).toBe(404);
    });

    it("updates a project and handles missing projects", async () => {
        mocks.updateProjectById.mockResolvedValue(true);
        const updated = await updateProject(
            request("/api/projects/1", "PUT", validProject),
            { params: Promise.resolve({ id: "1" }) }
        );
        expect(updated.status).toBe(204);

        mocks.updateProjectById.mockResolvedValue(false);
        const missing = await updateProject(
            request("/api/projects/2", "PUT", validProject),
            { params: Promise.resolve({ id: "2" }) }
        );
        expect(missing.status).toBe(404);
    });

    it("rejects unauthorized updates and deletes", async () => {
        mocks.isOwner.mockResolvedValue(false);
        const updated = await updateProject(
            request("/api/projects/1", "PUT", validProject),
            { params: Promise.resolve({ id: "1" }) }
        );
        const deleted = await deleteProject(request("/api/projects/1", "DELETE"), {
            params: Promise.resolve({ id: "1" }),
        });
        expect(updated.status).toBe(401);
        expect(deleted.status).toBe(401);
    });

    it("deletes a project and handles invalid and missing IDs", async () => {
        mocks.deleteProjectById.mockResolvedValue(true);
        const deleted = await deleteProject(request("/api/projects/1", "DELETE"), {
            params: Promise.resolve({ id: "1" }),
        });
        expect(deleted.status).toBe(204);

        const invalid = await deleteProject(request("/api/projects/abc", "DELETE"), {
            params: Promise.resolve({ id: "abc" }),
        });
        expect(invalid.status).toBe(400);

        mocks.deleteProjectById.mockResolvedValue(false);
        const missing = await deleteProject(request("/api/projects/2", "DELETE"), {
            params: Promise.resolve({ id: "2" }),
        });
        expect(missing.status).toBe(404);
    });
});
