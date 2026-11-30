import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { authConfig } from "@/lib/auth/auth.config";

export const { auth, handlers, signIn, signOut } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            async authorize(credentials) {
                const parsed = z.object({
                    email: z.string().trim().email(),
                    password: z.string().min(1).max(72),
                }).safeParse(credentials);
                if (!parsed.success) return null;
                if (Buffer.byteLength(parsed.data.password, "utf8") > 72) return null;

                const email = process.env.OWNER_EMAIL;
                const hash = process.env.OWNER_PASSWORD_HASH;
                if (!email || !hash) {
                    throw new Error("OWNER_EMAIL and OWNER_PASSWORD_HASH must be configured.");
                }
                if (parsed.data.email.toLowerCase() !== email.trim().toLowerCase()) {
                    return null;
                }
                if (!(await compare(parsed.data.password, hash))) return null;
                return { id: "owner", email: email.trim(), name: "Owner" };
            },
        }),
    ],
});
