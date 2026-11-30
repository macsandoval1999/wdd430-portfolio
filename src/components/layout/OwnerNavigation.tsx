import { isOwner } from "@/lib/auth/owner";
import { logout } from "@/lib/auth/auth-actions";

export default async function OwnerNavigation() {
    if (!(await isOwner())) return null;

    return (
        <><li>
            <a
                href="/dashboard"
                className="flex w-full border-2 border-transparent px-3 py-2 text-left font-mono text-[0.9rem] text-muted transition-colors duration-150 hover:border-border hover:text-accent-bright focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-bright"
            >
                Dashboard
            </a>
        </li><li>
                <form action={logout}>
                    <button
                        type="submit"
                        className="flex w-full border-2 border-transparent px-3 py-2 text-left font-mono text-[0.9rem] text-muted transition-colors duration-150 hover:border-border hover:text-accent-bright focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-bright"
                    >
                        Sign out
                    </button>
                </form>
            </li></>
    );
}
