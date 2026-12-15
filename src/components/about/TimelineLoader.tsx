import Timeline from "./Timeline";
import { getAllMilestones } from "@/src/lib/db/models/milestones-model";
import { isOwner } from "@/lib/auth/owner";

// Async Server Component: fetches milestones from the database, so wrap it in <Suspense> where it is used.
export default async function TimelineLoader() {
    const [milestones, manage] = await Promise.all([
        getAllMilestones(),
        isOwner(),
    ]);
    return <Timeline milestones={milestones} manage={manage} />;
}
