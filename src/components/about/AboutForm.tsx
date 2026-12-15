"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveAbout } from "@/lib/about/about-actions";
import type { Credential, Milestone } from "@/lib/about/about-types";

const field = "mt-2 w-full border-2 border-border bg-surface-raised px-4 py-3 text-base text-foreground focus:border-accent-bright focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-bright";
const label = "block font-mono text-sm font-bold text-foreground";

export default function AboutForm({ kind, item }: { kind: "credential" | "milestone"; item?: Credential | Milestone }) {
    let itemId: string | null = null;
    if (item) itemId = String(item.id);
    const action = saveAbout.bind(null, kind, itemId);
    const [state, formAction, pending] = useActionState(action, { errors: [] });
    let credential: Credential | undefined;
    let milestone: Milestone | undefined;
    if (item && "completed" in item) credential = item;
    if (item && "milestoneType" in item) milestone = item;

    return (
        <form action={formAction} className="max-w-3xl space-y-5 border-2 border-border bg-surface p-[clamp(1.5rem,4vw,2.5rem)] shadow-[4px_4px_0_#090609]">
            {state.errors.length > 0 && <div role="alert" className="border-2 border-accent p-4"><ul>{state.errors.map((error, index) => <li key={`${index}-${error}`}>{error}</li>)}</ul></div>}
            {kind === "credential" && <>
                <label className={label}>Name<input className={field} name="name" defaultValue={credential?.name} required /></label>
                <label className={label}>Type<select className={field} name="type" defaultValue={credential?.type ?? "certificate"}><option value="certificate">Certificate</option><option value="degree">Degree</option></select></label>
                <label className={label}><input type="checkbox" name="completed" defaultChecked={credential?.completed} /> Completed</label>
                <label className={label}>Completion date (MM/DD/YYYY)<input className={field} name="completedDate" defaultValue={credential?.completedDate ?? ""} /></label>
                <label className={label}>Expected date (MM/YYYY)<input className={field} name="expectedDate" defaultValue={credential?.expectedDate ?? ""} /></label>
            </>}
            {kind === "milestone" && <>
                <label className={label}>Title<input className={field} name="title" defaultValue={milestone?.title} required /></label>
                <label className={label}>Type<select className={field} name="milestoneType" defaultValue={milestone?.milestoneType ?? "course"}><option value="course">Course</option><option value="certification">Certification</option><option value="degree">Degree</option></select></label>
                <label className={label}>Course name<input className={field} name="courseName" defaultValue={milestone?.courseName ?? ""} /></label>
                <label className={label}>Certification name<input className={field} name="certificationName" defaultValue={milestone?.certificationName ?? ""} /></label>
                <label className={label}>Description<textarea className={field} name="description" defaultValue={milestone?.description} required /></label>
                <label className={label}>Key words (comma-separated)<input className={field} name="keyWords" defaultValue={milestone?.keyWords.join(", ")} /></label>
                <label className={label}>Project link<input className={field} name="projectLink" defaultValue={milestone?.projectLink ?? ""} /></label>
                <label className={label}>Completion date (MM-DD-YYYY)<input className={field} name="completionDate" defaultValue={milestone?.completionDate} required /></label>
            </>}
            <label className={label}>Milestone anchor (optional)<input className={field} name="milestoneId" defaultValue={item?.milestoneId ?? ""} /></label>
            <div className="flex items-center gap-5">
                <button disabled={pending} className="border-2 border-accent bg-accent px-4 py-2 font-mono font-bold text-[#fff7f2] disabled:opacity-60" type="submit">
                    {pending && "Saving..."}{!pending && "Save"}
                </button>
                <Link href="/dashboard" className="text-accent-bright underline">Cancel</Link>
            </div>
        </form>
    );
}
