import { notFound } from "next/navigation";
import AboutForm from "@/components/about/AboutForm";

export default async function CreateAboutPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
    const { kind } = await searchParams;
    if (kind !== "credential" && kind !== "milestone") notFound();
    return <>
        <p className="mb-3 font-mono text-sm font-bold uppercase tracking-[0.15em] text-accent-bright">Portfolio management</p>
        <h1 className="mb-8 text-[clamp(2.25rem,6vw,4rem)] text-foreground">Create {kind}</h1>
        <AboutForm kind={kind} />
    </>;
}