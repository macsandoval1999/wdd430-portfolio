import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSection from "@/components/dashboard/DashboardSection";
import SectionLoading from "@/components/behaviors/SectionLoading";
import {
    CredentialRows,
    MilestoneRows,
    ProjectRows,
} from "@/components/dashboard/DashboardRows";

export const metadata: Metadata = {
    title: "Dashboard",
    description: "Manage portfolio projects, credentials, and milestones.",
};

const linkClassName = "font-mono text-sm text-accent-bright underline underline-offset-4 transition-colors duration-150 hover:text-foreground focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright motion-reduce:transition-none";

export default function DashboardPage() {
    return (
        <>
            <header className="mb-10 border-2 border-border bg-[linear-gradient(135deg,var(--surface-raised),var(--surface))] p-[clamp(1.5rem,5vw,3rem)] shadow-[8px_8px_0_#090609]">
                <p className="mb-3 font-mono text-[0.8rem] font-bold uppercase tracking-[0.15em] text-accent-bright">Portfolio management</p>
                <h1 className="m-0 text-[clamp(2.25rem,6vw,4rem)] leading-[1.1] text-foreground">Dashboard</h1>
                <p className="mt-4 text-muted">Manage the projects, credentials, and milestones showcased in your portfolio.</p>
            </header>
            <DashboardSection
                id="projects"
                title="Your projects"
                action={<Link href="/projects/create" className={linkClassName}>Add project</Link>}
            >
                <Suspense fallback={<SectionLoading label="Loading projects..." variant="rows" />}>
                    <ProjectRows />
                </Suspense>
            </DashboardSection>
            <DashboardSection
                id="credentials"
                title="Credentials"
                className="mt-12"
                action={<Link href="/about/create?kind=credential" className={linkClassName}>Add credential</Link>}
            >
                <Suspense fallback={<SectionLoading label="Loading credentials..." variant="rows" />}>
                    <CredentialRows />
                </Suspense>
            </DashboardSection>
            <DashboardSection
                id="milestones"
                title="Milestones"
                className="mt-12"
                action={<Link href="/about/create?kind=milestone" className={linkClassName}>Add milestone</Link>}
            >
                <Suspense fallback={<SectionLoading label="Loading milestones..." variant="rows" />}>
                    <MilestoneRows />
                </Suspense>
            </DashboardSection>
        </>
    );
}