import type { ChildrenProps } from "@/src/lib/db/interfaces/component-interfaces";
import type { Metadata } from "next";

export const metadata: Metadata = {
    robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: ChildrenProps) {
    return (
        <div className="mx-auto flex min-h-[65vh] w-full max-w-md items-center py-8">
            {children}
        </div>
    );
}
