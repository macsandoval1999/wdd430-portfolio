import type { ChildrenProps } from "@/src/lib/db/interfaces/component-interfaces";

export default function AuthLayout({ children }: ChildrenProps) {
    return (
        <div className="mx-auto flex min-h-[65vh] w-full max-w-md items-center py-8">
            {children}
        </div>
    );
}
