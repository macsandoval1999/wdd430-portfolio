import Link from "next/link";
import type { RouteMessageProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function RouteNotFound({
    title,
    description,
    backHref,
    backLabel,
}: RouteMessageProps) {
    return (
        <section className="mx-auto w-full max-w-3xl border-2 border-border bg-surface p-[clamp(1.5rem,4vw,2.5rem)] shadow-[4px_4px_0_#090609]">
            <p className="mb-3 font-mono text-[0.8rem] font-bold uppercase tracking-[0.15em] text-accent-bright">
                Not found
            </p>
            <h1 className="m-0 text-[clamp(1.8rem,4vw,2.5rem)] leading-[1.2] text-foreground">
                {title}
            </h1>
            <p className="mb-0 mt-4 text-muted">{description}</p>
            <Link
                href={backHref}
                className="mt-6 inline-block border-2 border-accent bg-accent px-4 py-3 font-mono text-sm font-bold text-[#fff7f2] shadow-[4px_4px_0_#090609] hover:border-accent-bright focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright"
            >
                {backLabel}
            </Link>
        </section>
    );
}
