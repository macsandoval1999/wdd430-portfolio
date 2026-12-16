import { describe, expect, it } from "vitest";
import {
    isProjectType,
    parseProjectFilter,
    parseProjectId,
    parseProjectOrder,
    parseProjectPage,
    parseProjectSearchQuery,
    parseProjectSort,
} from "@/lib/utils/projects-validation";

describe("project validation utilities", () => {
    it("recognizes project types", () => {
        expect(isProjectType("opensource")).toBe(true);
        expect(isProjectType("school")).toBe(true);
        expect(isProjectType("other")).toBe(false);
        expect(isProjectType(null)).toBe(false);
    });

    it("cleans search queries and strips control characters", () => {
        expect(parseProjectSearchQuery("  Next\u0000.js  ")).toBe("Next.js");
        expect(parseProjectSearchQuery(null)).toBe("");
    });

    it("limits search queries to 100 characters", () => {
        expect(parseProjectSearchQuery("a".repeat(150)).length).toBe(100);
    });

    it("defaults and clamps page numbers", () => {
        expect(parseProjectPage("1")).toBe(1);
        expect(parseProjectPage("250")).toBe(250);
        expect(parseProjectPage("2000000")).toBe(1000000);
        expect(parseProjectPage("0")).toBe(1);
        expect(parseProjectPage("-1")).toBe(1);
        expect(parseProjectPage("abc")).toBe(1);
    });

    it("defaults invalid filters", () => {
        expect(parseProjectFilter("opensource")).toBe("opensource");
        expect(parseProjectFilter("school")).toBe("school");
        expect(parseProjectFilter("all")).toBe("all");
        expect(parseProjectFilter("other")).toBe("all");
    });

    it("defaults invalid sorting and ordering", () => {
        expect(parseProjectSort("title")).toBe("title");
        expect(parseProjectSort("recently_updated")).toBe("recently_updated");
        expect(parseProjectSort("other")).toBe("recently_updated");
        expect(parseProjectOrder("asc")).toBe("asc");
        expect(parseProjectOrder("desc")).toBe("desc");
        expect(parseProjectOrder("other")).toBe("desc");
    });

    it("validates project IDs", () => {
        expect(parseProjectId("42")).toBe(42);
        expect(parseProjectId("0")).toBeNull();
        expect(parseProjectId("-1")).toBeNull();
        expect(parseProjectId("4.2")).toBeNull();
        expect(parseProjectId("abc")).toBeNull();
    });
});
