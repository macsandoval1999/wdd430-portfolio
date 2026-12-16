import { describe, expect, it } from "vitest";
import { isMilestoneType, parseId } from "@/lib/utils/about-validation";

describe("parseId", () => {
    it("parses positive integer strings", () => {
        expect(parseId("1")).toBe(1);
        expect(parseId("2147483647")).toBe(2147483647);
    });

    it.each(["", "0", "-1", "1.5", "1e3", "abc", "2147483648", "9007199254740991"])(
        "rejects invalid ID %s",
        (value) => {
            expect(parseId(value)).toBeNull();
        }
    );
});

describe("isMilestoneType", () => {
    it("accepts valid milestone types", () => {
        expect(isMilestoneType("course")).toBe(true);
        expect(isMilestoneType("certification")).toBe(true);
        expect(isMilestoneType("degree")).toBe(true);
    });

    it("rejects invalid milestone types", () => {
        expect(isMilestoneType("project")).toBe(false);
        expect(isMilestoneType(null)).toBe(false);
        expect(isMilestoneType(1)).toBe(false);
    });
});
