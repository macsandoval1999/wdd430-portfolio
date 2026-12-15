"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function AboutError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not load the about page"
            description="The background, credentials, or milestones could not be displayed. Please try again."
            backHref="/"
            backLabel="Back to home"
        />
    );
}
