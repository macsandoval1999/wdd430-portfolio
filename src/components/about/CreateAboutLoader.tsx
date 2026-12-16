import { notFound } from "next/navigation";
import AboutForm from "@/components/about/AboutForm";
import type { CreateAboutContentProps } from "@/src/lib/db/interfaces/about-interfaces";
import { requirePageOwner } from "@/lib/auth/owner";

export default async function CreateAboutContent({
    searchParams,
}: CreateAboutContentProps) {
    await requirePageOwner();
    const { kind } = await searchParams;
    if (kind !== "credential" && kind !== "milestone") notFound();

    return <AboutForm kind={kind} />;
}
