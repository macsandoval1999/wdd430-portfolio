"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function HomeError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not load the home page"
            description="The portfolio home page could not be displayed. Please try again."
            backHref="/projects"
            backLabel="Browse projects"
        />
    );
}
