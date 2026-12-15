import Link from "next/link";
import DeleteAboutButton from "./DeleteAboutButton";
import type { AboutCardActionsProps } from "@/src/lib/db/interfaces/about-interfaces";

export default function AboutCardActions({ kind, id, name }: AboutCardActionsProps) {
    return (
        <div className="mt-4 flex items-center gap-5 border-t border-border pt-4">
            <Link
                href={`/about/${id}/edit?kind=${kind}`}
                aria-label={`Edit ${name}`}
                className="font-mono text-sm text-accent-bright underline underline-offset-4 hover:text-foreground focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright"
            >
                Edit
            </Link>
            <DeleteAboutButton kind={kind} id={id} name={name} />
        </div>
    );
}
