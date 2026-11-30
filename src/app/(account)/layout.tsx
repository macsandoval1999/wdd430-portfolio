import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isOwner } from "@/lib/auth/owner";

async function OwnerContent({ children }: { children: React.ReactNode }) {
    if (!(await isOwner())) redirect("/login");
    return <>{children}</>;
}

export default function AccountLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="mx-auto min-h-[calc(100vh-10rem)] w-[calc(100%-2rem)] max-w-6xl py-[clamp(2.5rem,6vw,5rem)]">
            <Suspense fallback={<p className="font-mono text-muted">Loading account...</p>}>
                <OwnerContent>{children}</OwnerContent>
            </Suspense>
        </div>
    );
}
