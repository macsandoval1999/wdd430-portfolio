"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function EditAboutError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not edit the portfolio item"
            description="The credential or milestone could not be loaded or saved. Please try again."
            backHref="/dashboard"
            backLabel="Back to dashboard"
        />
    );
}
