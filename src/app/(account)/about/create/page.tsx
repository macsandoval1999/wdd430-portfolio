import { Suspense } from "react";
import CreateAboutContent from "@/src/components/about/CreateAboutLoader";
import SectionLoading from "@/components/behaviors/SectionLoading";
import type { CreateAboutContentProps } from "@/src/lib/db/interfaces/about-interfaces";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Create Credential or Milestone",
    description: "Add a credential or milestone to the portfolio.",
};

export default function CreateAboutPage({
    searchParams,
}: CreateAboutContentProps) {
    return (
        <>
            <p className="mb-3 font-mono text-sm font-bold uppercase tracking-[0.15em] text-accent-bright">
                Portfolio management
            </p>
            <h1 className="mb-8 text-[clamp(2.25rem,6vw,4rem)] text-foreground">
                Create portfolio item
            </h1>
            <Suspense
                fallback={
                    <SectionLoading
                        label="Loading form..."
                        variant="credentials"
                    />
                }
            >
                <CreateAboutContent searchParams={searchParams} />
            </Suspense>
        </>
    );
}
