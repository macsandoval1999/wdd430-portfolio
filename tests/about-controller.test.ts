import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    isOwner: vi.fn(),
}));

vi.mock("@/lib/auth/owner", () => ({
    isOwner: mocks.isOwner,
}));

import { createAboutController } from "@/lib/db/controllers/about-controller";

interface TestItem {
    name: string;
}

function createModel() {
    return {
        get: vi.fn(),
        insert: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
    };
}

function parseTestItem(value: unknown) {
    if (
        typeof value === "object" &&
        value !== null &&
        "name" in value &&
        typeof value.name === "string" &&
        value.name.length > 0
    ) {
        return { success: true as const, data: { name: value.name } };
    }
    return {
        success: false as const,
        errors: ["Name is required."],
        formState: { errors: ["Name is required."] },
    };
}

function jsonRequest(method: string, body: unknown, contentType = "application/json") {
    return new NextRequest("http://localhost/api/test", {
        method,
        headers: contentType ? { "content-type": contentType } : undefined,
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

describe("createAboutController", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.isOwner.mockResolvedValue(true);
    });

    it("gets an item and handles invalid, missing, and database-error IDs", async () => {
        const model = createModel();
        model.get.mockResolvedValue({ id: 1, name: "Test" });
        const controller = createAboutController<TestItem>("test", parseTestItem, model);

        const found = await controller.get(
            {} as NextRequest,
            { params: Promise.resolve({ id: "1" }) }
        );
        expect(found.status).toBe(200);
        await expect(found.json()).resolves.toEqual({ id: 1, name: "Test" });

        model.get.mockResolvedValue(null);
        const missing = await controller.get(
            {} as NextRequest,
            { params: Promise.resolve({ id: "2" }) }
        );
        expect(missing.status).toBe(404);

        const invalid = await controller.get(
            {} as NextRequest,
            { params: Promise.resolve({ id: "abc" }) }
        );
        expect(invalid.status).toBe(400);

        model.get.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const failed = await controller.get(
            {} as NextRequest,
            { params: Promise.resolve({ id: "3" }) }
        );
        expect(failed.status).toBe(500);
        errorSpy.mockRestore();
    });

    it("creates a valid item", async () => {
        const model = createModel();
        model.insert.mockResolvedValue(undefined);
        const controller = createAboutController<TestItem>("test", parseTestItem, model);

        const response = await controller.create(jsonRequest("POST", { name: "Test" }));

        expect(response.status).toBe(201);
        expect(model.insert).toHaveBeenCalledWith({ name: "Test" });
    });

    it("rejects unauthorized create requests", async () => {
        mocks.isOwner.mockResolvedValue(false);
        const model = createModel();
        const controller = createAboutController<TestItem>("test", parseTestItem, model);

        const response = await controller.create(jsonRequest("POST", { name: "Test" }));

        expect(response.status).toBe(401);
        expect(model.insert).not.toHaveBeenCalled();
    });

    it("rejects non-JSON, invalid JSON, and validation failures", async () => {
        const model = createModel();
        const controller = createAboutController<TestItem>("test", parseTestItem, model);

        const wrongType = await controller.create(
            jsonRequest("POST", { name: "Test" }, "text/plain")
        );
        expect(wrongType.status).toBe(415);

        const invalidJson = new NextRequest("http://localhost/api/test", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: "{",
        });
        const badJson = await controller.create(invalidJson);
        expect(badJson.status).toBe(400);

        const invalidBody = await controller.create(
            jsonRequest("POST", { name: "" })
        );
        expect(invalidBody.status).toBe(400);
    });

    it("handles create database errors", async () => {
        const model = createModel();
        model.insert.mockRejectedValue(new Error("database"));
        const controller = createAboutController<TestItem>("test", parseTestItem, model);
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

        const response = await controller.create(jsonRequest("POST", { name: "Test" }));

        expect(response.status).toBe(500);
        errorSpy.mockRestore();
    });

    it("returns a safe error when reading the request body fails", async () => {
        const model = createModel();
        const controller = createAboutController<TestItem>("test", parseTestItem, model);
        const request = jsonRequest("POST", { name: "Test" });
        vi.spyOn(request, "json").mockRejectedValue(new Error("stream failure"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

        const response = await controller.create(request);

        expect(response.status).toBe(500);
        await expect(response.json()).resolves.toEqual({ error: "Failed to read request body." });
        expect(model.insert).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });

    it("updates valid items and handles missing IDs and items", async () => {
        const model = createModel();
        model.update.mockResolvedValue(true);
        const controller = createAboutController<TestItem>("test", parseTestItem, model);

        const updated = await controller.update(
            jsonRequest("PUT", { name: "Updated" }),
            { params: Promise.resolve({ id: "1" }) }
        );
        expect(updated.status).toBe(204);
        expect(model.update).toHaveBeenCalledWith(1, { name: "Updated" });

        const invalid = await controller.update(
            jsonRequest("PUT", { name: "Updated" }),
            { params: Promise.resolve({ id: "0" }) }
        );
        expect(invalid.status).toBe(400);

        model.update.mockResolvedValue(false);
        const missing = await controller.update(
            jsonRequest("PUT", { name: "Updated" }),
            { params: Promise.resolve({ id: "2" }) }
        );
        expect(missing.status).toBe(404);
    });

    it("rejects unauthorized updates and deletes", async () => {
        mocks.isOwner.mockResolvedValue(false);
        const model = createModel();
        const controller = createAboutController<TestItem>("test", parseTestItem, model);

        const update = await controller.update(
            jsonRequest("PUT", { name: "Updated" }),
            { params: Promise.resolve({ id: "1" }) }
        );
        const deleted = await controller.delete({} as NextRequest, {
            params: Promise.resolve({ id: "1" }),
        });

        expect(update.status).toBe(401);
        expect(deleted.status).toBe(401);
    });

    it("deletes items and handles invalid, missing, and database-error cases", async () => {
        const model = createModel();
        model.delete.mockResolvedValue(true);
        const controller = createAboutController<TestItem>("test", parseTestItem, model);

        const deleted = await controller.delete({} as NextRequest, {
            params: Promise.resolve({ id: "1" }),
        });
        expect(deleted.status).toBe(204);

        const invalid = await controller.delete({} as NextRequest, {
            params: Promise.resolve({ id: "-1" }),
        });
        expect(invalid.status).toBe(400);

        model.delete.mockResolvedValue(false);
        const missing = await controller.delete({} as NextRequest, {
            params: Promise.resolve({ id: "2" }),
        });
        expect(missing.status).toBe(404);

        model.delete.mockRejectedValue(new Error("database"));
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const failed = await controller.delete({} as NextRequest, {
            params: Promise.resolve({ id: "3" }),
        });
        expect(failed.status).toBe(500);
        errorSpy.mockRestore();
    });
});
