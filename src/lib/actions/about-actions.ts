"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth/owner";
import {
    parseCredential,
    parseMilestoneForm,
} from "../db/models/schemas/about-schemas";
import { parseId } from "../utils/about-validation";
import type { AboutFormState } from "../db/interfaces/about-interfaces";
import type { AboutKind } from "../db/types/about-types";
import {
    deleteCredentialById,
    insertCredential,
    updateCredentialById,
} from "../db/models/credentials-model";
import {
    deleteMilestoneById,
    insertMilestone,
    updateMilestoneById,
} from "../db/models/milestones-model";

function text(form: FormData, key: string) {
    const value = form.get(key);
    if (typeof value !== "string") return "";
    return value.trim();
}

function optional(form: FormData, key: string) {
    return text(form, key) || null;
}

function refreshAbout() {
    revalidatePath("/about");
    revalidatePath("/dashboard");
}

export async function saveAbout(
    kind: AboutKind,
    id: string | null,
    _state: AboutFormState,
    form: FormData
): Promise<AboutFormState> {
    await requireOwner();
    let itemId: number | null = null;
    if (id !== null) {
        itemId = parseId(id);
        if (itemId === null) return { errors: ["Invalid ID."] };
    }

    try {
        if (kind === "credential") {
            const parsed = parseCredential({
                name: text(form, "name"),
                type: text(form, "type"),
                completed: form.get("completed") === "on",
                completedDate: optional(form, "completedDate"),
                expectedDate: optional(form, "expectedDate"),
                milestoneId: optional(form, "milestoneId"),
            });
            if (!parsed.success) return parsed.formState;
            if (itemId === null) await insertCredential(parsed.data);
            else if (!(await updateCredentialById(itemId, parsed.data)))
                return { errors: ["Credential not found."] };
        } else if (kind === "milestone") {
            const parsed = parseMilestoneForm({
                title: text(form, "title"),
                milestoneId: optional(form, "milestoneId"),
                courseName: optional(form, "courseName"),
                certificationName: optional(form, "certificationName"),
                description: text(form, "description"),
                keyWords: text(form, "keyWords")
                    .split(",")
                    .map((word) => word.trim())
                    .filter(Boolean),
                projectLink: optional(form, "projectLink"),
                milestoneType: text(form, "milestoneType"),
                completionDate: text(form, "completionDate"),
            });
            if (!parsed.success) return parsed.formState;
            if (itemId === null) await insertMilestone(parsed.data);
            else if (!(await updateMilestoneById(itemId, parsed.data)))
                return { errors: ["Milestone not found."] };
        } else {
            return { errors: ["Invalid item type."] };
        }
    } catch (error) {
        console.error("Failed to save about item:", error);
        return { errors: ["Unable to save. Please try again."] };
    }
    refreshAbout();
    redirect("/dashboard");
}

export async function deleteAbout(
    kind: AboutKind,
    id: number
) {
    await requireOwner();
    if (!Number.isInteger(id) || id < 1 || id > 2147483647)
        throw new Error("Invalid ID.");
    let deleted = false;
    if (kind === "credential") deleted = await deleteCredentialById(id);
    else if (kind === "milestone") deleted = await deleteMilestoneById(id);
    else throw new Error("Invalid item type.");
    if (!deleted) throw new Error("Item not found.");
    refreshAbout();
}
