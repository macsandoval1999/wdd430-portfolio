import { describe, expect, it } from "vitest";
import {
    parsePositiveInteger,
    parseProjectFilterValue,
    parseProjectForm,
    parseProjectOrderValue,
    parseProjectSortValue,
} from "@/lib/db/models/schemas/projects-schemas";

const project = {
    title: "Portfolio",
    description: "A full-stack portfolio application.",
    type: "school",
    technologies: "Next.js, PostgreSQL",
    website: "https://example.com",
    repository: "https://github.com/example/portfolio",
    course: "WDD 430",
    lastUpdated: "12/25/2025",
};

describe("parseProjectForm", () => {
    it("accepts a valid project", () => {
        expect(parseProjectForm(project)).toEqual({
            success: true,
            data: project,
        });
    });

    it("accepts empty optional URLs and course", () => {
        expect(parseProjectForm({
            ...project,
            website: "",
            repository: "",
            course: "",
        }).success).toBe(true);
    });

    it("rejects short required text", () => {
        expect(parseProjectForm({ ...project, title: "A" }).success).toBe(false);
        expect(parseProjectForm({ ...project, description: "short" }).success).toBe(false);
    });

    it("rejects invalid project types", () => {
        expect(parseProjectForm({ ...project, type: "personal" }).success).toBe(false);
    });

    it("rejects empty and oversized technology lists", () => {
        expect(parseProjectForm({ ...project, technologies: "" }).success).toBe(false);
        expect(parseProjectForm({ ...project, technologies: " ".repeat(3) }).success).toBe(false);
        expect(parseProjectForm({ ...project, technologies: "a".repeat(2001) }).success).toBe(false);
    });

    it("rejects invalid URLs", () => {
        expect(parseProjectForm({ ...project, website: "ftp://example.com" }).success).toBe(false);
        expect(parseProjectForm({ ...project, repository: "not a url" }).success).toBe(false);
    });

    it("rejects invalid calendar dates", () => {
        expect(parseProjectForm({ ...project, lastUpdated: "13/25/2025" }).success).toBe(false);
        expect(parseProjectForm({ ...project, lastUpdated: "02/30/2025" }).success).toBe(false);
        expect(parseProjectForm({ ...project, lastUpdated: "2025-12-25" }).success).toBe(false);
    });
});

describe("project query parsers", () => {
    it("parses positive integers", () => {
        expect(parsePositiveInteger("25")).toEqual({ success: true, data: 25 });
        expect(parsePositiveInteger("0").success).toBe(false);
        expect(parsePositiveInteger("-1").success).toBe(false);
        expect(parsePositiveInteger("1.5").success).toBe(false);
    });

    it("parses filters, sorts, and orders", () => {
        expect(parseProjectFilterValue("all").success).toBe(true);
        expect(parseProjectFilterValue("opensource").success).toBe(true);
        expect(parseProjectFilterValue("school").success).toBe(true);
        expect(parseProjectFilterValue("other").success).toBe(false);
        expect(parseProjectSortValue("title").success).toBe(true);
        expect(parseProjectSortValue("recently_updated").success).toBe(true);
        expect(parseProjectSortValue("other").success).toBe(false);
        expect(parseProjectOrderValue("asc").success).toBe(true);
        expect(parseProjectOrderValue("desc").success).toBe(true);
        expect(parseProjectOrderValue("other").success).toBe(false);
    });
});
