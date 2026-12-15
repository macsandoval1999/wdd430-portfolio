import { Suspense } from "react";
import type { Metadata } from "next";
import ProjectResultsLoader from "@/src/components/projects/ProjectResultsLoader";
import ProjectSearchLoader from "@/src/components/projects/ProjectSearchLoader";
import SectionLoading from "@/src/components/behaviors/SectionLoading";
import type { ProjectPageProps } from "@/src/lib/db/interfaces/projects-interfaces";
import { publicPageMetadata } from "@/src/lib/utils/metadata";

export const metadata: Metadata = publicPageMetadata(
    "Open Source Projects",
    "Open-source projects and community contributions by Marco Sandoval.",
    "/projects/opensource"
);

export default async function OpenSourceProjectsPage({
    searchParams,
}: ProjectPageProps) {
    return (
        <>
            <header className="mb-8">
                <p className="mb-3 font-mono text-[0.8rem] font-bold uppercase tracking-[0.15em] text-accent-bright">
                    Community work
                </p>
                <h1 className="m-0 text-[clamp(2.25rem,6vw,4rem)] leading-[1.1] text-foreground">
                    Open source
                </h1>
                <p className="mb-0 mt-5 max-w-[44rem] text-[clamp(1rem,2vw,1.2rem)] text-muted">
                    This space is for projects and contributions made in
                    collaboration with the open-source community.
                </p>
            </header>
            <Suspense
                fallback={
                    <div
                        aria-hidden="true"
                        className="mb-6 h-[5.5rem] border-2 border-border bg-surface motion-safe:animate-pulse"
                    />
                }
            >
                <ProjectSearchLoader
                    searchParams={searchParams}
                    fixedType="opensource"
                />
            </Suspense>
            <Suspense
                fallback={
                    <SectionLoading
                        label="Loading projects..."
                        variant="projects"
                    />
                }
            >
                <ProjectResultsLoader
                    pathname="/projects/opensource"
                    searchParams={searchParams}
                    fixedType="opensource"
                    emptyState={{
                        title: "My open-source portfolio is just getting started",
                        description:
                            "I don’t have public open-source projects to share yet. Check back later for updates as I begin contributing to community projects.",
                    }}
                />
            </Suspense>
        </>
    );
}
