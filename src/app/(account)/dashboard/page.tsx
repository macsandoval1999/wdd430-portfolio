import Link from "next/link";
import type { Metadata } from "next";
import { getAllProjects } from "@/lib/projects/models/projects-models";
import DeleteProjectButton from "@/components/projects/DeleteProjectButton";
import { logout } from "@/lib/auth/auth-actions";
import { getAllCredentials } from "@/lib/about/models/credentials-model";
import { getAllMilestones } from "@/lib/about/models/milestones-model";
import DeleteAboutButton from "@/components/about/DeleteAboutButton";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
    const [projects, credentials, milestones] = await Promise.all([
        getAllProjects(), getAllCredentials(), getAllMilestones(),
    ]);
    return (
        <>
            <header className="mb-10 border-2 border-border bg-[linear-gradient(135deg,var(--surface-raised),var(--surface))] p-[clamp(1.5rem,5vw,3rem)] shadow-[8px_8px_0_#090609]">
                <p className="mb-3 font-mono text-[0.8rem] font-bold uppercase tracking-[0.15em] text-accent-bright">Portfolio management</p>
                <h1 className="m-0 text-[clamp(2.25rem,6vw,4rem)] leading-[1.1] text-foreground">Dashboard</h1>
                <p className="mt-4 text-muted">Manage the projects showcased in your portfolio.</p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                    <Link href="/projects/create" className="inline-block border-2 border-accent bg-accent px-4 py-2 font-mono text-sm font-bold text-[#fff7f2] no-underline shadow-[4px_4px_0_#090609] hover:border-accent-bright hover:bg-accent-bright hover:text-[#170b0e] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright">Create project</Link>
                </div>
            </header>
            <h2 className="mb-6 text-[clamp(1.7rem,4vw,2.5rem)] text-foreground">Your projects</h2>
            <ul className="space-y-3 p-0">
                {projects.map((project) => <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-surface p-4">
                    <span>{project.title}</span>
                    <div className="flex items-center gap-4">
                        <Link className="text-accent-bright underline" href={`/projects/${project.id}/edit`} aria-label={`Edit ${project.title}`}>Edit</Link>
                        <DeleteProjectButton id={project.id} title={project.title} />
                    </div>
                </li>)}
            </ul>
            {projects.length === 0 && <p className="text-muted">No projects yet.</p>}
            <section className="mt-12">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h2 className="m-0 text-[clamp(1.7rem,4vw,2.5rem)] text-foreground">Credentials</h2>
                    <Link href="/about/create?kind=credential" className="font-mono text-sm text-accent-bright underline">Add credential</Link>
                </div>
                <ul className="space-y-3 p-0">
                    {credentials.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-surface p-4">
                        <span>{item.name}</span>
                        <div className="flex gap-4"><Link className="text-accent-bright underline" href={`/about/${item.id}/edit?kind=credential`}>Edit</Link><DeleteAboutButton kind="credential" id={item.id} name={item.name} /></div>
                    </li>)}
                </ul>
            </section>
            <section className="mt-12">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h2 className="m-0 text-[clamp(1.7rem,4vw,2.5rem)] text-foreground">Milestones</h2>
                    <Link href="/about/create?kind=milestone" className="font-mono text-sm text-accent-bright underline">Add milestone</Link>
                </div>
                <ul className="space-y-3 p-0">
                    {milestones.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-surface p-4">
                        <span>{item.title}</span>
                        <div className="flex gap-4"><Link className="text-accent-bright underline" href={`/about/${item.id}/edit?kind=milestone`}>Edit</Link><DeleteAboutButton kind="milestone" id={item.id} name={item.title} /></div>
                    </li>)}
                </ul>
            </section>
        </>
    );
}