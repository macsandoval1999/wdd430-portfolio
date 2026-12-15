import { Suspense } from "react";
import type { Metadata } from "next";
import EditProjectLoader from "@/src/components/projects/EditProjectLoader";
import SectionLoading from "@/src/components/behaviors/SectionLoading";
import type { ProjectRouteContext } from "@/src/lib/db/interfaces/projects-interfaces";

export const metadata: Metadata = {
    title: "Edit Project",
    description: "Edit an existing portfolio project.",
};

export default function EditProjectPage({
    params,
}: ProjectRouteContext) {
    return (
        <>
            <header className="mb-8">
                <p className="mb-3 font-mono text-[0.8rem] font-bold uppercase tracking-[0.15em] text-accent-bright">
                    Portfolio management
                </p>
                <h1 className="m-0 text-[clamp(2.25rem,6vw,4rem)] leading-[1.1] text-foreground">
                    Edit project
                </h1>
            </header>
            <Suspense
                fallback={
                    <SectionLoading
                        label="Loading project..."
                        variant="form"
                    />
                }
            >
                <EditProjectLoader params={params} />
            </Suspense>
        </>
    );
}
