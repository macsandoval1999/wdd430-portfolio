import SubNavLinks from "@/src/components/layout/SubNavLinks";
import { Suspense } from "react";
import type { ChildrenProps } from "@/src/lib/db/interfaces/component-interfaces";

const projectSections = [
    { href: "/projects", label: "Overview" },
    { href: "/projects/all", label: "All Projects" },
    { href: "/projects/school", label: "School Projects" },
    { href: "/projects/opensource", label: "Open Source" },
];

export default function ProjectsLayout({ children }: ChildrenProps) {
    return (
        <main className="mx-auto min-h-[calc(100vh-10rem)] w-[calc(100%-2rem)] max-w-6xl py-[clamp(2.5rem,6vw,5rem)]">
            <Suspense fallback={<p className="mb-8 font-mono text-sm text-muted">Loading project navigation...</p>}>
                <SubNavLinks links={projectSections} label="Project categories" />
            </Suspense>
            {children}
        </main>
    );
}