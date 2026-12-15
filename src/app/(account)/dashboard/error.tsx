"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function DashboardError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not load the dashboard"
            description="The dashboard could not be loaded or the requested change could not be completed. Please try again."
            backHref="/"
            backLabel="Back to home"
        />
    );
}
