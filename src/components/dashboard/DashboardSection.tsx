"use client";

import { useState } from "react";
import type { ReactNode } from "react";

export default function DashboardSection({
    id,
    title,
    action,
    children,
    className = "",
}: {
    id: string;
    title: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <section className={className} aria-labelledby={`${id}-heading`}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h2 id={`${id}-heading`} className="m-0 text-[clamp(1.7rem,4vw,2.5rem)] text-foreground">
                    <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`${id}-content`}
                        onClick={() => setIsOpen((open) => !open)}
                        className="flex items-center gap-3 text-left transition-colors duration-150 hover:text-accent-bright focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright motion-reduce:transition-none"
                    >
                        {title}
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className={`h-5 w-5 shrink-0 text-accent-bright transition-transform duration-300 ease-out motion-reduce:transition-none ${isOpen ? "rotate-180" : "rotate-0"}`}
                        >
                            <path d="m6 9 6 6 6-6" />
                        </svg>
                    </button>
                </h2>
                {action}
            </div>
            <div
                id={`${id}-content`}
                aria-hidden={!isOpen}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
                <div className="min-h-0 overflow-hidden">
                    <div className={`transition-transform duration-300 ease-out motion-reduce:transition-none ${isOpen ? "translate-y-0" : "-translate-y-2"}`}>
                        {children}
                    </div>
                </div>
            </div>
        </section>
    );
}
