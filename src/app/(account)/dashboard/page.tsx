import Link from "next/link";
import type { Metadata } from "next";
import { getAllProjects } from "@/lib/projects/models/projects-models";
import DeleteProjectButton from "@/components/projects/DeleteProjectButton";
import { getAllCredentials } from "@/lib/about/models/credentials-model";
import { getAllMilestones } from "@/lib/about/models/milestones-model";
import DeleteAboutButton from "@/components/about/DeleteAboutButton";
import DashboardSection from "@/components/dashboard/DashboardSection";

export const metadata: Metadata = { title: "Dashboard" };

const rowClassName = "flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-surface p-4 shadow-[4px_4px_0_#090609] transition duration-200 ease-out hover:border-accent-bright hover:bg-surface-raised hover:shadow-[6px_6px_0_#090609] motion-reduce:transition-none";
const linkClassName = "font-mono text-sm text-accent-bright underline underline-offset-4 transition-colors duration-150 hover:text-foreground focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright motion-reduce:transition-none";

export default async function DashboardPage() {
    const [projects, credentials, milestones] = await Promise.all([
        getAllProjects(), getAllCredentials(), getAllMilestones(),
    ]);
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
                <ul className="space-y-3 p-0">
                    {projects.map((project) => <li key={project.id} className={rowClassName}>
                        <span>{project.title}</span>
                        <div className="flex items-center gap-4">
                            <Link className={linkClassName} href={`/projects/${project.id}/edit`} aria-label={`Edit ${project.title}`}>Edit</Link>
                            <DeleteProjectButton id={project.id} title={project.title} />
                        </div>
                    </li>)}
                </ul>
                {projects.length === 0 && <p className="text-muted">No projects yet.</p>}
            </DashboardSection>
            <DashboardSection
                id="credentials"
                title="Credentials"
                className="mt-12"
                action={<Link href="/about/create?kind=credential" className={linkClassName}>Add credential</Link>}
            >
                <ul className="space-y-3 p-0">
                    {credentials.map((item) => <li key={item.id} className={rowClassName}>
                        <span>{item.name}</span>
                        <div className="flex gap-4"><Link className={linkClassName} href={`/about/${item.id}/edit?kind=credential`}>Edit</Link><DeleteAboutButton kind="credential" id={item.id} name={item.name} /></div>
                    </li>)}
                </ul>
            </DashboardSection>
            <DashboardSection
                id="milestones"
                title="Milestones"
                className="mt-12"
                action={<Link href="/about/create?kind=milestone" className={linkClassName}>Add milestone</Link>}
            >
                <ul className="space-y-3 p-0">
                    {milestones.map((item) => <li key={item.id} className={rowClassName}>
                        <span>{item.title}</span>
                        <div className="flex gap-4"><Link className={linkClassName} href={`/about/${item.id}/edit?kind=milestone`}>Edit</Link><DeleteAboutButton kind="milestone" id={item.id} name={item.title} /></div>
                    </li>)}
                </ul>
            </DashboardSection>
        </>
    );
}