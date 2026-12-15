"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function CreateAboutError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not create the portfolio item"
            description="The credential or milestone form could not be loaded or submitted. Please try again."
            backHref="/dashboard"
            backLabel="Back to dashboard"
        />
    );
}
