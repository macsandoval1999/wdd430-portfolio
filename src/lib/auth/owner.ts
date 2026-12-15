import { auth } from "@/auth";
import { connection } from "next/server";

export async function isOwner() {
    await connection();
    try {
        const session = await auth();
        return session?.user?.email?.toLowerCase() === process.env.OWNER_EMAIL?.trim().toLowerCase() && !!process.env.OWNER_EMAIL;
    } catch {
        return false;
    }
}

export async function requireOwner() {
    if (!(await isOwner())) {
        throw new Error("Not authenticated as the portfolio owner.");
    }
}
