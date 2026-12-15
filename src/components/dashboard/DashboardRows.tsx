import Link from "next/link";
import DeleteProjectButton from "@/components/projects/DeleteProjectButton";
import DeleteAboutButton from "@/components/about/DeleteAboutButton";
import { getAllProjects } from "@/lib/projects/models/projects-models";
import { getAllCredentials } from "@/lib/about/models/credentials-model";
import { getAllMilestones } from "@/lib/about/models/milestones-model";

const rowClassName = "flex items-center justify-between gap-4 border-2 border-border bg-surface p-4 shadow-[4px_4px_0_#090609] transition duration-200 ease-out hover:border-accent-bright hover:bg-surface-raised hover:shadow-[6px_6px_0_#090609] motion-reduce:transition-none";
const linkClassName = "font-mono text-sm text-accent-bright underline underline-offset-4 transition-colors duration-150 hover:text-foreground focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright motion-reduce:transition-none";

export async function ProjectRows() {
    const projects = await getAllProjects();

    return (
        <>
            <ul className="space-y-3 p-0">
                {projects.map((project) => (
                    <li key={project.id} className={rowClassName}>
                        <span className="min-w-0 flex-1 break-words">{project.title}</span>
                        <div className="flex shrink-0 items-center gap-4 whitespace-nowrap">
                            <Link
                                className={linkClassName}
                                href={`/projects/${project.id}/edit`}
                                aria-label={`Edit ${project.title}`}
                            >
                                Edit
                            </Link>
                            <DeleteProjectButton id={project.id} title={project.title} />
                        </div>
                    </li>
                ))}
            </ul>
            {projects.length === 0 && <p className="text-muted">No projects yet.</p>}
        </>
    );
}

export async function CredentialRows() {
    const credentials = await getAllCredentials();

    return (
        <ul className="space-y-3 p-0">
            {credentials.map((item) => (
                <li key={item.id} className={rowClassName}>
                    <span className="min-w-0 flex-1 break-words">{item.name}</span>
                    <div className="flex shrink-0 gap-4 whitespace-nowrap">
                        <Link
                            className={linkClassName}
                            href={`/about/${item.id}/edit?kind=credential`}
                        >
                            Edit
                        </Link>
                        <DeleteAboutButton kind="credential" id={item.id} name={item.name} />
                    </div>
                </li>
            ))}
        </ul>
    );
}

export async function MilestoneRows() {
    const milestones = await getAllMilestones();

    return (
        <ul className="space-y-3 p-0">
            {milestones.map((item) => (
                <li key={item.id} className={rowClassName}>
                    <span className="min-w-0 flex-1 break-words">{item.title}</span>
                    <div className="flex shrink-0 gap-4 whitespace-nowrap">
                        <Link
                            className={linkClassName}
                            href={`/about/${item.id}/edit?kind=milestone`}
                        >
                            Edit
                        </Link>
                        <DeleteAboutButton kind="milestone" id={item.id} name={item.title} />
                    </div>
                </li>
            ))}
        </ul>
    );
}

export function DashboardRowsLoading({ label }: { label: string }) {
    return (
        <div role="status" aria-label={`Loading ${label}`} aria-live="polite">
            <span className="sr-only">Loading {label}...</span>
            <div className="space-y-3">
                {Array.from({ length: 3 }, (_, index) => (
                    <div
                        key={index}
                        className="h-16 border-2 border-border bg-surface p-4 shadow-[4px_4px_0_#090609] motion-safe:animate-pulse"
                    >
                        <div className="h-5 w-2/3 bg-border" />
                    </div>
                ))}
            </div>
        </div>
    );
}
