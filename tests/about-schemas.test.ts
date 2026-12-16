import { describe, expect, it } from "vitest";
import {
    isValidMilestoneType,
    parseCredential,
    parseMilestone,
    parseMilestoneForm,
} from "@/lib/db/models/schemas/about-schemas";

const credential = {
    name: "AWS Certified Developer",
    type: "certificate",
    completed: true,
    completedDate: "12/25/2025",
    expectedDate: null,
    milestoneId: "aws-developer",
};

describe("parseCredential", () => {
    it("accepts a completed credential", () => {
        expect(parseCredential(credential)).toEqual({
            success: true,
            data: credential,
        });
    });

    it("accepts an incomplete credential", () => {
        expect(parseCredential({
            ...credential,
            completed: false,
            completedDate: null,
            expectedDate: "06/2027",
        }).success).toBe(true);
    });

    it("rejects missing names", () => {
        const result = parseCredential({ ...credential, name: " " });
        expect(result.success).toBe(false);
        if (!result.success) expect(result.formState.fieldErrors?.name).toBeDefined();
    });

    it("rejects invalid types", () => {
        expect(parseCredential({ ...credential, type: "badge" }).success).toBe(false);
    });

    it("rejects invalid dates and date combinations", () => {
        expect(parseCredential({ ...credential, completedDate: "02/30/2025" }).success).toBe(false);
        expect(parseCredential({ ...credential, completedDate: null }).success).toBe(false);
        expect(parseCredential({ ...credential, expectedDate: "13/2025" }).success).toBe(false);
    });

    it("rejects invalid milestone slugs", () => {
        expect(parseCredential({ ...credential, milestoneId: "Bad Slug" }).success).toBe(false);
    });
});

const milestone = {
    title: "Web Development",
    milestoneId: "web-development",
    courseName: "WDD 430",
    certificationName: null,
    description: "Build full-stack applications.",
    keyWords: ["Next.js", "PostgreSQL"],
    projectLink: "/projects/wdd430",
    milestoneType: "course",
    completionDate: "12-25-2025",
};

describe("milestone schemas", () => {
    it("accepts a complete milestone", () => {
        expect(parseMilestone(milestone)).toEqual({
            success: true,
            data: milestone,
        });
    });

    it("transforms form dates to the database format", () => {
        const result = parseMilestoneForm({
            ...milestone,
            completionDate: "12/25/2025",
        });
        expect(result.success).toBe(true);
        if (result.success) expect(result.data.completionDate).toBe("12-25-2025");
    });

    it("rejects invalid required fields", () => {
        expect(parseMilestone({ ...milestone, title: "" }).success).toBe(false);
        expect(parseMilestone({ ...milestone, description: "" }).success).toBe(false);
        expect(parseMilestone({ ...milestone, keyWords: [""] }).success).toBe(false);
    });

    it("rejects invalid URLs, dates, and milestone types", () => {
        expect(parseMilestone({ ...milestone, projectLink: "ftp://example.com" }).success).toBe(false);
        expect(parseMilestone({ ...milestone, completionDate: "02-30-2025" }).success).toBe(false);
        expect(parseMilestone({ ...milestone, milestoneType: "project" }).success).toBe(false);
        expect(isValidMilestoneType("course")).toBe(true);
        expect(isValidMilestoneType("project")).toBe(false);
    });

    it("accepts null and local project links", () => {
        expect(parseMilestone({ ...milestone, projectLink: null }).success).toBe(true);
        expect(parseMilestone({ ...milestone, projectLink: "https://example.com" }).success).toBe(true);
    });
});
