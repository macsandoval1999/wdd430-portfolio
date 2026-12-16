import { describe, expect, it } from "vitest";
import { formatDate } from "@/lib/utils/date-input";

describe("formatDate", () => {
    it("formats full dates", () => {
        expect(formatDate("")).toBe("");
        expect(formatDate("1")).toBe("1");
        expect(formatDate("12")).toBe("12/");
        expect(formatDate("12252025")).toBe("12/25/2025");
        expect(formatDate("12-25-2025")).toBe("12/25/2025");
    });

    it("formats month-only dates", () => {
        expect(formatDate("", true)).toBe("");
        expect(formatDate("12")).toBe("12/");
        expect(formatDate("122025", true)).toBe("12/2025");
        expect(formatDate("12-2025", true)).toBe("12/2025");
    });

    it("limits input length", () => {
        expect(formatDate("123456789")).toBe("12/34/5678");
        expect(formatDate("123456789", true)).toBe("12/3456");
    });
});
