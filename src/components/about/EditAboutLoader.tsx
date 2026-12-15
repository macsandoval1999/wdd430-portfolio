import { notFound } from "next/navigation";
import AboutForm from "@/components/about/AboutForm";
import type { EditAboutContentProps } from "@/src/lib/db/interfaces/about-interfaces";
import { parseId } from "@/src/lib/utils/about-validation";
import { getCredentialById } from "@/src/lib/db/models/credentials-model";
import { getMilestoneById } from "@/src/lib/db/models/milestones-model";
import { requirePageOwner } from "@/lib/auth/owner";

export default async function EditAboutContent({
    params,
    searchParams,
}: EditAboutContentProps) {
    await requirePageOwner();
    const id = parseId((await params).id);
    const { kind } = await searchParams;
    if (id === null || (kind !== "credential" && kind !== "milestone"))
        notFound();

    let item;
    if (kind === "credential") item = await getCredentialById(id);
    else item = await getMilestoneById(id);
    if (!item) notFound();

    return <AboutForm kind={kind} item={item} />;
}
