"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function ProjectsError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not load the projects overview"
            description="The project categories or recent projects could not be displayed. Please try again."
            backHref="/"
            backLabel="Back to home"
        />
    );
}
