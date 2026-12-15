import { Suspense } from "react";
import EditAboutContent from "@/src/components/about/EditAboutLoader";
import SectionLoading from "@/components/behaviors/SectionLoading";
import type { EditAboutContentProps } from "@/src/lib/db/interfaces/about-interfaces";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Edit Credential or Milestone",
    description: "Edit a portfolio credential or milestone.",
};

export default function EditAboutPage({
    params,
    searchParams,
}: EditAboutContentProps) {
    return (
        <>
            <p className="mb-3 font-mono text-sm font-bold uppercase tracking-[0.15em] text-accent-bright">
                Portfolio management
            </p>
            <h1 className="mb-8 text-[clamp(2.25rem,6vw,4rem)] text-foreground">
                Edit portfolio item
            </h1>
            <Suspense
                fallback={
                    <SectionLoading
                        label="Loading form..."
                        variant="form"
                    />
                }
            >
                <EditAboutContent params={params} searchParams={searchParams} />
            </Suspense>
        </>
    );
}
