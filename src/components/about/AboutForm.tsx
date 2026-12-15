"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveAbout } from "@/src/lib/actions/about-actions";
import type { AboutFormField } from "@/src/lib/db/types/about-types";
import type { AboutFormProps, Credential, Milestone } from "@/src/lib/db/interfaces/about-interfaces";
import { formatDateInput, handleDateKeyDown } from "@/src/lib/utils/date-input";

const fieldClassName =
    "mt-2 w-full border-2 border-border bg-surface-raised px-4 py-3 text-base text-foreground focus:border-accent-bright focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-bright";
const label = "block font-mono text-sm font-bold text-foreground";

export default function AboutForm({ kind, item }: AboutFormProps) {
    let itemId: string | null = null;
    if (item) itemId = String(item.id);
    const action = saveAbout.bind(null, kind, itemId);
    const [state, formAction, pending] = useActionState(action, { errors: [] });
    let credential: Credential | undefined;
    let milestone: Milestone | undefined;
    if (item && "completed" in item) credential = item;
    if (item && "milestoneType" in item) milestone = item;

    function getFieldErrorProps(field: AboutFormField) {
        const errors = state.fieldErrors?.[field];
        if (!errors || errors.length === 0) return {};
        return {
            "aria-invalid": true,
            "aria-describedby": errors
                .map((_, index) => `${field}-error-${index}`)
                .join(" "),
        };
    }

    function getFieldClassName(field: AboutFormField) {
        const errors = state.fieldErrors?.[field];
        if (errors && errors.length > 0)
            return `${fieldClassName} border-accent`;
        return fieldClassName;
    }

    function renderFieldErrors(field: AboutFormField) {
        const errors = state.fieldErrors?.[field];
        if (!errors || errors.length === 0) return null;
        return (
            <span className="mt-2 block font-mono text-sm font-normal text-accent-bright">
                {errors.map((error, index) => (
                    <span
                        id={`${field}-error-${index}`}
                        className="block"
                        key={`${field}-${index}`}
                    >
                        {error}
                    </span>
                ))}
            </span>
        );
    }

    return (
        <form
            action={formAction}
            noValidate
            className="max-w-3xl space-y-5 border-2 border-border bg-surface p-[clamp(1.5rem,4vw,2.5rem)] shadow-[4px_4px_0_#090609]"
        >
            {(state.errors.length > 0 || state.fieldErrors) && (
                <div
                    role="alert"
                    className="border-2 border-accent bg-surface-raised p-4"
                >
                    <p className="mt-0 font-bold">
                        Please correct the highlighted fields.
                    </p>
                    {state.errors.length > 0 && (
                        <ul>
                            {state.errors.map((error, index) => (
                                <li key={`${index}-${error}`}>{error}</li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
            {kind === "credential" && (
                <>
                    <label className={label}>
                        Name <span className="text-accent-bright">*</span>
                        <input
                            {...getFieldErrorProps("name")}
                            className={getFieldClassName("name")}
                            name="name"
                            placeholder="e.g. Web Development Certificate"
                            defaultValue={credential?.name}
                            required
                        />
                        {renderFieldErrors("name")}
                    </label>
                    <label className={label}>
                        Type <span className="text-accent-bright">*</span>
                        <select
                            {...getFieldErrorProps("type")}
                            className={getFieldClassName("type")}
                            name="type"
                            defaultValue={credential?.type ?? "certificate"}
                        >
                            <option value="certificate">Certificate</option>
                            <option value="degree">Degree</option>
                        </select>
                        {renderFieldErrors("type")}
                    </label>
                    <label className={label}>
                        <input
                            {...getFieldErrorProps("completed")}
                            type="checkbox"
                            name="completed"
                            defaultChecked={credential?.completed}
                        />{" "}
                        Completed
                        {renderFieldErrors("completed")}
                    </label>
                    <label className={label}>
                        Completion date (MM/DD/YYYY) <span className="text-accent-bright">*</span> (if completed)
                        <input
                            {...getFieldErrorProps("completedDate")}
                            className={getFieldClassName("completedDate")}
                            name="completedDate"
                            inputMode="numeric"
                            placeholder="MM/DD/YYYY"
                            defaultValue={credential?.completedDate ?? ""}
                            onChange={(event) => formatDateInput(event.currentTarget)}
                            onKeyDown={(event) => handleDateKeyDown(event)}
                        />
                        {renderFieldErrors("completedDate")}
                    </label>
                    <label className={label}>
                        Expected date (MM/YYYY)
                        <input
                            {...getFieldErrorProps("expectedDate")}
                            className={getFieldClassName("expectedDate")}
                            name="expectedDate"
                            inputMode="numeric"
                            placeholder="MM/YYYY"
                            defaultValue={credential?.expectedDate ?? ""}
                            onChange={(event) => formatDateInput(event.currentTarget, true)}
                            onKeyDown={(event) => handleDateKeyDown(event, true)}
                        />
                        {renderFieldErrors("expectedDate")}
                    </label>
                </>
            )}
            {kind === "milestone" && (
                <>
                    <label className={label}>
                        Title <span className="text-accent-bright">*</span>
                        <input
                            {...getFieldErrorProps("title")}
                            className={getFieldClassName("title")}
                            name="title"
                            placeholder="e.g. Completed full-stack development"
                            defaultValue={milestone?.title}
                            required
                        />
                        {renderFieldErrors("title")}
                    </label>
                    <label className={label}>
                        Type <span className="text-accent-bright">*</span>
                        <select
                            {...getFieldErrorProps("milestoneType")}
                            className={getFieldClassName("milestoneType")}
                            name="milestoneType"
                            defaultValue={milestone?.milestoneType ?? "course"}
                        >
                            <option value="course">Course</option>
                            <option value="certification">Certification</option>
                            <option value="degree">Degree</option>
                        </select>
                        {renderFieldErrors("milestoneType")}
                    </label>
                    <label className={label}>
                        Course name
                        <input
                            {...getFieldErrorProps("courseName")}
                            className={getFieldClassName("courseName")}
                            name="courseName"
                            placeholder="e.g. Full-Stack Development"
                            defaultValue={milestone?.courseName ?? ""}
                        />
                        {renderFieldErrors("courseName")}
                    </label>
                    <label className={label}>
                        Certification name
                        <input
                            {...getFieldErrorProps("certificationName")}
                            className={getFieldClassName("certificationName")}
                            name="certificationName"
                            placeholder="e.g. Web Development Certificate"
                            defaultValue={milestone?.certificationName ?? ""}
                        />
                        {renderFieldErrors("certificationName")}
                    </label>
                    <label className={label}>
                        Description <span className="text-accent-bright">*</span>
                        <textarea
                            {...getFieldErrorProps("description")}
                            className={getFieldClassName("description")}
                            name="description"
                            placeholder="Describe what you learned or accomplished"
                            defaultValue={milestone?.description}
                            required
                        />
                        {renderFieldErrors("description")}
                    </label>
                    <label className={label}>
                        Key words (comma-separated)
                        <input
                            {...getFieldErrorProps("keyWords")}
                            className={getFieldClassName("keyWords")}
                            name="keyWords"
                            placeholder="e.g. React, databases, APIs"
                            defaultValue={milestone?.keyWords.join(", ")}
                        />
                        {renderFieldErrors("keyWords")}
                    </label>
                    <label className={label}>
                        Project link
                        <input
                            {...getFieldErrorProps("projectLink")}
                            className={getFieldClassName("projectLink")}
                            name="projectLink"
                            placeholder="e.g. /projects or https://example.com"
                            defaultValue={milestone?.projectLink ?? ""}
                        />
                        {renderFieldErrors("projectLink")}
                    </label>
                    <label className={label}>
                        Completion date (MM/DD/YYYY) <span className="text-accent-bright">*</span>
                        <input
                            {...getFieldErrorProps("completionDate")}
                            className={getFieldClassName("completionDate")}
                            name="completionDate"
                            inputMode="numeric"
                            placeholder="MM/DD/YYYY"
                            defaultValue={milestone?.completionDate.replace(/-/g, "/")}
                            onChange={(event) => formatDateInput(event.currentTarget)}
                            onKeyDown={(event) => handleDateKeyDown(event)}
                            required
                        />
                        {renderFieldErrors("completionDate")}
                    </label>
                </>
            )}
            <label className={label}>
                Milestone anchor (optional)
                <input
                    {...getFieldErrorProps("milestoneId")}
                    className={getFieldClassName("milestoneId")}
                    name="milestoneId"
                    placeholder="e.g. web-development-certificate"
                    defaultValue={item?.milestoneId ?? ""}
                />
                {renderFieldErrors("milestoneId")}
            </label>
            <div className="flex items-center gap-5">
                <button
                    disabled={pending}
                    className="border-2 border-accent bg-accent px-4 py-2 font-mono font-bold text-[#fff7f2] disabled:opacity-60"
                    type="submit"
                >
                    {pending && "Saving..."}
                    {!pending && "Save"}
                </button>
                <Link
                    href="/dashboard"
                    className="text-accent-bright underline"
                >
                    Cancel
                </Link>
            </div>
        </form>
    );
}
