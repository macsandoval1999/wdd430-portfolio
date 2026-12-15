"use client";

import { deleteAbout } from "@/src/lib/actions/about-actions";
import type { AboutCardActionsProps } from "@/src/lib/db/interfaces/about-interfaces";

export default function DeleteAboutButton({
    kind,
    id,
    name,
}: AboutCardActionsProps) {
    const action = deleteAbout.bind(null, kind, id);
    return (
        <form
            action={action}
            onSubmit={(event) => {
                if (!window.confirm(`Delete "${name}"? This cannot be undone.`))
                    event.preventDefault();
            }}
        >
            <button
                type="submit"
                aria-label={`Delete ${name}`}
                className="font-mono text-sm text-accent-bright underline underline-offset-4 hover:text-foreground focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-bright"
            >
                Delete
            </button>
        </form>
    );
}
