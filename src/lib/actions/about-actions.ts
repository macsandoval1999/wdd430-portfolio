"use server";

import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth/owner";
import {
    parseCredential,
    parseMilestoneForm,
} from "../db/models/schemas/about-schemas";
import {
    aboutFormText,
    aboutOptionalFormText,
    parseId,
    refreshAbout,
} from "../utils/about-validation";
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
                name: aboutFormText(form, "name"),
                type: aboutFormText(form, "type"),
                completed: form.get("completed") === "on",
                completedDate: aboutOptionalFormText(form, "completedDate"),
                expectedDate: aboutOptionalFormText(form, "expectedDate"),
                milestoneId: aboutOptionalFormText(form, "milestoneId"),
            });
            if (!parsed.success) return parsed.formState;
            if (itemId === null) await insertCredential(parsed.data);
            else if (!(await updateCredentialById(itemId, parsed.data)))
                return { errors: ["Credential not found."] };
        } else if (kind === "milestone") {
            const parsed = parseMilestoneForm({
                title: aboutFormText(form, "title"),
                milestoneId: aboutOptionalFormText(form, "milestoneId"),
                courseName: aboutOptionalFormText(form, "courseName"),
                certificationName: aboutOptionalFormText(form, "certificationName"),
                description: aboutFormText(form, "description"),
                keyWords: aboutFormText(form, "keyWords")
                    .split(",")
                    .map((word) => word.trim())
                    .filter(Boolean),
                projectLink: aboutOptionalFormText(form, "projectLink"),
                milestoneType: aboutFormText(form, "milestoneType"),
                completionDate: aboutFormText(form, "completionDate"),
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
    try {
        if (kind === "credential") deleted = await deleteCredentialById(id);
        else if (kind === "milestone") deleted = await deleteMilestoneById(id);
        else throw new Error("Invalid item type.");
    } catch (error) {
        if (error instanceof Error && error.message === "Invalid item type.") {
            throw error;
        }
        console.error("Failed to delete about item:", error);
        throw new Error("Unable to delete. Please try again.");
    }
    if (!deleted) throw new Error("Item not found.");
    refreshAbout();
}
