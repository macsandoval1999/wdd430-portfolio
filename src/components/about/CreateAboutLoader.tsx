import { notFound } from "next/navigation";
import AboutForm from "@/components/about/AboutForm";
import type { CreateAboutContentProps } from "@/src/lib/db/interfaces/about-interfaces";

export default async function CreateAboutContent({
    searchParams,
}: CreateAboutContentProps) {
    const { kind } = await searchParams;
    if (kind !== "credential" && kind !== "milestone") notFound();

    return <AboutForm kind={kind} />;
}
