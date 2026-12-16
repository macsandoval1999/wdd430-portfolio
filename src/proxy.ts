import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
    matcher: ["/dashboard/:path*", "/projects/create", "/projects/:id/edit", "/about/create", "/about/:id/edit", "/login"],
};
