import { auth } from "@/src/lib/auth/auth";
import { connection } from "next/server";
import { redirect } from "next/navigation";

export async function isOwner() {
    await connection();
    try {
        const session = await auth();
        return (
            session?.user?.email?.toLowerCase() ===
                process.env.OWNER_EMAIL?.trim().toLowerCase() &&
            !!process.env.OWNER_EMAIL
        );
    } catch (error) {
        console.error("Failed to verify owner session:", error);
        return false;
    }
}

export async function requireOwner() {
    if (!(await isOwner())) {
        throw new Error("Not authenticated as the portfolio owner.");
    }
}

export async function requirePageOwner() {
    if (!(await isOwner())) {
        redirect("/login");
    }
}
