"use client";

import RouteError from "@/src/components/behaviors/RouteError";
import type { ErrorBoundaryProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function LoginError({ error, retry }: ErrorBoundaryProps) {
    return (
        <RouteError
            error={error}
            retry={retry}
            title="Could not load sign in"
            description="The sign-in page could not be loaded or sign-in could not be completed. Please try again."
            backHref="/"
            backLabel="Back to home"
        />
    );
}
