"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function CreateProjectError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not create a project"
            description="The project form could not be loaded or submitted. Please try again."
            backHref="/dashboard"
            backLabel="Back to dashboard"
        />
    );
}
