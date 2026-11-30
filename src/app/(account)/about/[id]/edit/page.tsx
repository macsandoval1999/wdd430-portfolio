import { notFound } from "next/navigation";
import AboutForm from "@/components/about/AboutForm";
import { parseId } from "@/lib/about/about-validation";
import { getCredentialById } from "@/lib/about/models/credentials-model";
import { getMilestoneById } from "@/lib/about/models/milestones-model";

export default async function EditAboutPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ kind?: string }> }) {
    const id = parseId((await params).id);
    const { kind } = await searchParams;
    if (id === null || (kind !== "credential" && kind !== "milestone")) notFound();
    let item;
    if (kind === "credential") item = await getCredentialById(id);
    else item = await getMilestoneById(id);
    if (!item) notFound();
    return <>
        <p className="mb-3 font-mono text-sm font-bold uppercase tracking-[0.15em] text-accent-bright">Portfolio management</p>
        <h1 className="mb-8 text-[clamp(2.25rem,6vw,4rem)] text-foreground">Edit {kind}</h1>
        <AboutForm kind={kind} item={item} />
    </>;
}
