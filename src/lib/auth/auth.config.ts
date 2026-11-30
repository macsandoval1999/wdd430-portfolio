import type { NextAuthConfig } from "next-auth";

export const authConfig = {
    pages: {
        signIn: "/login", // use your own login page instead of the Auth.js default
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
            const isLoggedIn = !!ownerEmail && auth?.user?.email?.toLowerCase() === ownerEmail;

            const path = nextUrl.pathname;
            const isProtected =
                path === "/dashboard" ||
                path.startsWith("/dashboard/") ||
                path === "/projects/create" ||
                /^\/projects\/[^/]+\/edit\/?$/.test(path) ||
                path === "/about/create" ||
                /^\/about\/[^/]+\/edit\/?$/.test(path);

            if (isProtected) {
                if (isLoggedIn) return true;
                return false; // redirects to /login
            }

            // Redirect already-logged-in users away from the login page
            if (isLoggedIn && nextUrl.pathname === "/login") {
                return Response.redirect(new URL("/dashboard", nextUrl));
            }

            return true;
        },
    },
    providers: [], // providers are added in auth.ts
} satisfies NextAuthConfig;
