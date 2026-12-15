"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function OpenSourceProjectsError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not load open-source projects"
            description="The open-source project list or its filters could not be loaded. Please try again."
            backHref="/projects"
            backLabel="Back to projects"
        />
    );
}
