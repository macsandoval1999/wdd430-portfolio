"use client";

import { useActionState } from "react";
import { authenticate } from "@/src/lib/actions/auth-actions";

export function LoginForm() {
    const [errorMessage, formAction, isPending] = useActionState(
        authenticate,
        undefined
    );

    return (
        <form action={formAction} className="mt-6 space-y-5">
            <div>
                <label
                    htmlFor="email"
                    className="block font-mono text-sm font-bold text-foreground"
                >
                    Email <span className="text-accent-bright">*</span>
                </label>
                <input
                    className="mt-2 w-full border-2 border-border bg-surface-raised px-4 py-3 text-base text-foreground focus:border-accent-bright focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-bright"
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="username"
                    required
                />
            </div>
            <div>
                <label
                    htmlFor="password"
                    className="block font-mono text-sm font-bold text-foreground"
                >
                    Password <span className="text-accent-bright">*</span>
                </label>
                <input
                    className="mt-2 w-full border-2 border-border bg-surface-raised px-4 py-3 text-base text-foreground focus:border-accent-bright focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-bright"
                    id="password"
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                />
            </div>
            <button
                disabled={isPending}
                className="border-2 border-accent bg-accent px-4 py-2 font-mono text-sm font-bold text-[#fff7f2] shadow-[4px_4px_0_#090609] hover:border-accent-bright hover:bg-accent-bright hover:text-[#170b0e] disabled:opacity-60 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright"
                type="submit"
            >
                {isPending && "Signing in..."}
                {!isPending && "Sign In"}
            </button>
            {errorMessage && <p role="alert">{errorMessage}</p>}
        </form>
    );
}
