import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
    title: "Owner sign in",
    description: "Sign in to manage the portfolio.",
};

export default function LoginPage() {
    return (
        <section className="w-full border-2 border-border bg-surface p-[clamp(1.5rem,5vw,2.5rem)] shadow-[6px_6px_0_#090609]">
            <p className="mb-3 font-mono text-[0.8rem] font-bold uppercase tracking-[0.15em] text-accent-bright">Portfolio management</p>
            <h1 className="m-0 text-[clamp(2.25rem,6vw,3rem)] leading-[1.1] text-foreground">Owner sign in</h1>
            <p className="mt-4 text-muted">Sign in to manage your portfolio.</p>
            <LoginForm />
        </section>
    );
}
