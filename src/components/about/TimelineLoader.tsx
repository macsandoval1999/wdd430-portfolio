import Timeline from "./Timeline";
import { getDb } from "@/lib/getDb";
import type { Milestone } from "@/lib/about/about-types";
import { isOwner } from "@/lib/auth/owner";

// Async Server Component: fetches milestones from the database, so wrap it in <Suspense> where it is used.
export default async function TimelineLoader() {
    const [response, manage] = await Promise.all([getDb("/api/milestones"), isOwner()]);
    if (!response.ok) throw new Error(`Failed to load milestones (${response.status}).`);
    const milestones: Milestone[] = await response.json();
    return <Timeline milestones={milestones} manage={manage} />;
}
