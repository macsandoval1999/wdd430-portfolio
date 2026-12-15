import { z } from "zod";
import type { AboutFormField } from "../../types/about-types";
import type { AboutFormState } from "../../interfaces/about-interfaces";

function validDate(value: string, separator: "/" | "-", monthOnly = false) {
    let pattern = new RegExp(
        `^\\d{2}\\${separator}\\d{2}\\${separator}\\d{4}$`
    );
    if (monthOnly) pattern = /^\d{2}\/\d{4}$/;
    if (!pattern.test(value)) return false;
    const parts = value.split(separator).map(Number);
    const month = parts[0];
    let day = 1;
    let year = parts[1];
    if (!monthOnly) {
        day = parts[1];
        year = parts[2];
    }
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    return (
        year > 0 &&
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

const nullableText = z.string().trim().max(255).nullable();
const slug = nullableText.refine(
    (value) => value === null || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
    "Use a lowercase hyphenated anchor."
);
const url = z
    .string()
    .trim()
    .max(500)
    .nullable()
    .refine((value) => {
        if (value === null) return true;
        if (value.startsWith("/") && !value.startsWith("//")) return true;
        try {
            const parsed = new URL(value);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
            return false;
        }
    }, "Enter a valid HTTP(S) URL or local path.");

export const CredentialSchema = z
    .object({
        name: z.string().trim().min(1, "Name is required.").max(255),
        type: z.enum(["certificate", "degree"]),
        completed: z.boolean(),
        completedDate: z
            .string()
            .nullable()
            .refine(
                (value) => value === null || validDate(value, "/"),
                "Use a valid MM/DD/YYYY date."
            ),
        expectedDate: z
            .string()
            .nullable()
            .refine(
                (value) => value === null || validDate(value, "/", true),
                "Use a valid MM/YYYY date."
            ),
        milestoneId: slug,
    })
    .refine((value) => !value.completed || value.completedDate !== null, {
        message: "Completed credentials need a completion date.",
        path: ["completedDate"],
    });

export const MilestoneTypeSchema = z.enum([
    "course",
    "certification",
    "degree",
]);
export const MilestoneSchema = z.object({
    title: z.string().trim().min(1, "Title is required.").max(255),
    milestoneId: slug,
    courseName: nullableText,
    certificationName: nullableText,
    description: z
        .string()
        .trim()
        .min(1, "Description is required.")
        .max(10000),
    keyWords: z.array(z.string().trim().min(1).max(255)).max(100),
    projectLink: url,
    milestoneType: MilestoneTypeSchema,
    completionDate: z
        .string()
        .refine(
            (value) => validDate(value, "-"),
            "Use a valid MM-DD-YYYY date."
        ),
});

const MilestoneFormSchema = MilestoneSchema.extend({
    completionDate: z
        .string()
        .refine(
            (value) => validDate(value, "/"),
            "Use a valid MM/DD/YYYY date."
        )
        .transform((value) => value.replace(/\//g, "-")),
});

export function formatAboutErrors(error: z.ZodError): AboutFormState {
    const fieldErrors: AboutFormState["fieldErrors"] = {};
    const errors: string[] = [];

    for (const issue of error.issues) {
        if (issue.path.length === 0) {
            errors.push(issue.message);
            continue;
        }

        const field = issue.path[0] as AboutFormField;
        if (!fieldErrors[field]) fieldErrors[field] = [];
        fieldErrors[field]?.push(issue.message);
    }

    return { errors, fieldErrors };
}

export function parseCredential(value: unknown) {
    const result = CredentialSchema.safeParse(value);
    if (!result.success) {
        return {
            success: false as const,
            formState: formatAboutErrors(result.error),
            errors: result.error.issues.map((issue) => issue.message),
        };
    }
    return { success: true as const, data: result.data };
}

export function parseMilestone(value: unknown) {
    const result = MilestoneSchema.safeParse(value);
    if (!result.success) {
        return {
            success: false as const,
            formState: formatAboutErrors(result.error),
            errors: result.error.issues.map((issue) => issue.message),
        };
    }
    return { success: true as const, data: result.data };
}

export function parseMilestoneForm(value: unknown) {
    const result = MilestoneFormSchema.safeParse(value);
    if (!result.success) {
        return {
            success: false as const,
            formState: formatAboutErrors(result.error),
            errors: result.error.issues.map((issue) => issue.message),
        };
    }
    return { success: true as const, data: result.data };
}

export function isValidMilestoneType(value: unknown) {
    return MilestoneTypeSchema.safeParse(value).success;
}
