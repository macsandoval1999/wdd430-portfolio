import { getDatabase } from "../client";
import type { Milestone, MilestoneInput } from "../interfaces/about-interfaces";
import type { MilestoneType } from "../types/about-types";

// Columns are snake_case in the database, so they are aliased to the camelCase names used by the Milestone type.
// completion_date is formatted in SQL as 'MM-DD-YYYY' so callers receive a plain string.

// GET ALL: get all milestones, newest first.
// GET ALL by type: get all milestones filtered by type if provided.
export async function getAllMilestones(
    type?: MilestoneType | null
): Promise<Milestone[]> {
    const sql = getDatabase();
    if (!type) {
        const rows = await sql`
            SELECT id, title, milestone_id AS "milestoneId", course_name AS "courseName",
                certification_name AS "certificationName", description, key_words AS "keyWords",
                project_link AS "projectLink", milestone_type AS "milestoneType",
                to_char(completion_date, 'MM-DD-YYYY') AS "completionDate"
            FROM milestones ORDER BY milestones.completion_date DESC, id DESC`;
        return rows as Milestone[];
    }
    const rows = await sql`
        SELECT id, title, milestone_id AS "milestoneId", course_name AS "courseName",
            certification_name AS "certificationName", description, key_words AS "keyWords",
            project_link AS "projectLink", milestone_type AS "milestoneType",
            to_char(completion_date, 'MM-DD-YYYY') AS "completionDate"
        FROM milestones WHERE milestone_type = ${type}
        ORDER BY milestones.completion_date DESC, id DESC`;
    return rows as Milestone[];
}

// GET by ID: get one milestone by its ID
export async function getMilestoneById(id: number): Promise<Milestone | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, title, milestone_id AS "milestoneId", course_name AS "courseName",
            certification_name AS "certificationName", description, key_words AS "keyWords",
            project_link AS "projectLink", milestone_type AS "milestoneType",
            to_char(completion_date, 'MM-DD-YYYY') AS "completionDate"
        FROM milestones WHERE id = ${id}`;
    let milestone: Milestone | null = null;
    if (rows.length > 0) {
        milestone = rows[0] as Milestone;
    }

    return milestone;
}

export async function insertMilestone(value: MilestoneInput): Promise<void> {
    const sql = getDatabase();
    const words = JSON.stringify(value.keyWords);
    await sql`INSERT INTO milestones (title, milestone_id, course_name, certification_name, description, key_words, project_link, milestone_type, completion_date)
        VALUES (${value.title}, ${value.milestoneId}, ${value.courseName}, ${value.certificationName},
            ${value.description}, ARRAY(SELECT jsonb_array_elements_text(${words}::jsonb)),
            ${value.projectLink}, ${value.milestoneType}, to_date(${value.completionDate}, 'MM-DD-YYYY'))`;
}

export async function updateMilestoneById(
    id: number,
    value: MilestoneInput
): Promise<boolean> {
    const sql = getDatabase();
    const words = JSON.stringify(value.keyWords);
    const rows = await sql`UPDATE milestones SET title = ${value.title}, milestone_id = ${value.milestoneId},
        course_name = ${value.courseName}, certification_name = ${value.certificationName},
        description = ${value.description}, key_words = ARRAY(SELECT jsonb_array_elements_text(${words}::jsonb)),
        project_link = ${value.projectLink}, milestone_type = ${value.milestoneType},
        completion_date = to_date(${value.completionDate}, 'MM-DD-YYYY') WHERE id = ${id} RETURNING id`;
    return rows.length === 1;
}

export async function deleteMilestoneById(id: number): Promise<boolean> {
    const sql = getDatabase();
    const rows = await sql`DELETE FROM milestones WHERE id = ${id} RETURNING id`;
    return rows.length === 1;
}
