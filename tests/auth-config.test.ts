import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { authConfig } from "@/lib/auth/auth.config";

describe("route authorization", () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("redirects visitors and non-owners from every management route", () => {
        vi.stubEnv("OWNER_EMAIL", "owner@example.test");
        const other = { user: { email: "other@example.test" }, expires: "2099-01-01" };
        for (const path of [
            "/dashboard",
            "/dashboard/nested",
            "/projects/create",
            "/projects/1/edit",
            "/about/create",
            "/about/1/edit",
        ]) {
            const request = new NextRequest(`http://localhost${path}`);
            expect(authConfig.callbacks.authorized({ auth: null, request })).toBe(false);
            expect(authConfig.callbacks.authorized({ auth: other, request })).toBe(false);
        }
    });

    it("allows the owner into management and redirects them away from login", () => {
        vi.stubEnv("OWNER_EMAIL", "owner@example.test");
        const owner = { user: { email: "OWNER@example.test" }, expires: "2099-01-01" };
        const dashboard = new NextRequest("http://localhost/dashboard");
        const login = new NextRequest("http://localhost/login");

        expect(authConfig.callbacks.authorized({ auth: owner, request: dashboard })).toBe(true);
        const response = authConfig.callbacks.authorized({ auth: owner, request: login });
        expect(response).toBeInstanceOf(Response);
        if (!(response instanceof Response)) throw new Error("Expected redirect response.");
        expect(response.headers.get("location")).toBe("http://localhost/dashboard");
        expect(authConfig.callbacks.authorized({ auth: null, request: login })).toBe(true);
    });
});
