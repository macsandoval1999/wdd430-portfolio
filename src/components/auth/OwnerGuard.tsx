import { requirePageOwner } from "@/lib/auth/owner";
import type { ChildrenProps } from "@/src/lib/db/interfaces/component-interfaces";

export default async function OwnerGuard({ children }: ChildrenProps) {
    await requirePageOwner();
    return children;
}
