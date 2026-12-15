"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { RouteErrorProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function RouteError({
    error,
    retry,
    title,
    description,
    backHref,
    backLabel,
}: RouteErrorProps) {
    useEffect(() => {
        console.error(`${title}:`, error);
    }, [error, title]);

    return (
        <section
            role="alert"
            className="mx-auto w-full max-w-3xl border-2 border-border bg-surface p-[clamp(1.5rem,4vw,2.5rem)] shadow-[4px_4px_0_#090609]"
        >
            <p className="mb-3 font-mono text-[0.8rem] font-bold uppercase tracking-[0.15em] text-accent-bright">
                Something went wrong
            </p>
            <h1 className="m-0 text-[clamp(1.8rem,4vw,2.5rem)] leading-[1.2] text-foreground">
                {title}
            </h1>
            <p className="mb-0 mt-4 text-muted">{description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-5">
                <button
                    type="button"
                    onClick={() => retry()}
                    className="border-2 border-accent bg-accent px-4 py-3 font-mono text-sm font-bold text-[#fff7f2] shadow-[4px_4px_0_#090609] hover:border-accent-bright focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright"
                >
                    Try again
                </button>
                <Link
                    href={backHref}
                    className="font-mono text-sm text-accent-bright underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright"
                >
                    {backLabel}
                </Link>
            </div>
        </section>
    );
}
