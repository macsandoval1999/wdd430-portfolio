import { Suspense } from "react";
import OwnerGuard from "@/components/auth/OwnerGuard";
import type { ChildrenProps } from "@/src/lib/db/interfaces/component-interfaces";
import type { Metadata } from "next";

export const metadata: Metadata = {
    robots: { index: false, follow: false },
};

export default function AccountLayout({ children }: ChildrenProps) {
    return (
        <div className="mx-auto min-h-[calc(100vh-10rem)] w-[calc(100%-2rem)] max-w-6xl py-[clamp(2.5rem,6vw,5rem)]">
            <Suspense fallback={null}>
                <OwnerGuard>{children}</OwnerGuard>
            </Suspense>
        </div>
    );
}
