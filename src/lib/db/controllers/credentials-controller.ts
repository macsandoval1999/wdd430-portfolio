import { NextResponse } from "next/server";
import { io } from "next/cache";
import { parseCredential } from "../models/schemas/about-schemas";
import {
    getAllCredentials,
    getCredentialById,
    insertCredential,
    updateCredentialById,
    deleteCredentialById,
} from "../models/credentials-model";
import { createAboutController } from "./about-controller";

const controller = createAboutController("credential", parseCredential, {
    get: getCredentialById,
    insert: insertCredential,
    update: updateCredentialById,
    delete: deleteCredentialById,
});
export const getCredential = controller.get;
export const createCredential = controller.create;
export const updateCredential = controller.update;
export const deleteCredential = controller.delete;

export async function getCredentials() {
    await io();
    try {
        return NextResponse.json(await getAllCredentials());
    } catch (error) {
        console.error("GET /api/credentials failed:", error);
        return NextResponse.json(
            { error: "Failed to load credentials" },
            { status: 500 }
        );
    }
}
