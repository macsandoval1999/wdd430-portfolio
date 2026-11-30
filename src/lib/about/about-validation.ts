import type { MilestoneType } from "./about-types";
import { MilestoneTypeSchema } from "./about-schemas";

export function isMilestoneType(value: unknown): value is MilestoneType {
    return MilestoneTypeSchema.safeParse(value).success;
}

// Returns the id as a number only if it is a positive integer (e.g. "12"), otherwise null.
export function parseId(value: string): number | null {
    if (!/^\d+$/.test(value)) {
        return null;
    }
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
        return null;
    }

    return id;
}
