"use server";

import { signIn, signOut } from "@/src/lib/auth/auth";
import { AuthError } from "next-auth";

export async function authenticate(
    _previousState: string | undefined,
    formData: FormData
) {
    try {
        await signIn("credentials", {
            email: formData.get("email"),
            password: formData.get("password"),
            redirectTo: "/dashboard",
        });
    } catch (error) {
        if (error instanceof AuthError) {
            if (error.type === "CredentialsSignin") {
                return "Invalid email or password.";
            }
            console.error("Sign-in failed:", error);
            return "Unable to sign in. Please try again.";
        }
        throw error;
    }
}

export async function logout() {
    await signOut({ redirectTo: "/" });
}
