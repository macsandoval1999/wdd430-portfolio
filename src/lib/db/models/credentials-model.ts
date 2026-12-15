import { getDatabase } from "../client";
import type { Credential, CredentialInput } from "../interfaces/about-interfaces";

// Columns are snake_case in the database, so they are aliased to the camelCase names used by the Credential type.
// Dates are formatted in SQL so callers receive plain strings: completed 'MM/DD/YYYY', expected 'MM/YYYY'.

// GET ALL: get all credentials
export async function getAllCredentials(): Promise<Credential[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, name, type, completed,
            to_char(completed_date, 'MM/DD/YYYY') AS "completedDate",
            to_char(expected_date, 'MM/YYYY') AS "expectedDate",
            milestone_id AS "milestoneId"
        FROM credentials ORDER BY id`;
    return rows as Credential[];
}

// GET by ID: get one credential by its ID
export async function getCredentialById(
    id: number
): Promise<Credential | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, name, type, completed,
            to_char(completed_date, 'MM/DD/YYYY') AS "completedDate",
            to_char(expected_date, 'MM/YYYY') AS "expectedDate",
            milestone_id AS "milestoneId"
        FROM credentials WHERE id = ${id}`;
    let credential: Credential | null = null;
    if (rows.length > 0) {
        credential = rows[0] as Credential;
    }

    return credential;
}

export async function insertCredential(value: CredentialInput): Promise<void> {
    const sql = getDatabase();
    await sql`INSERT INTO credentials (name, type, completed, completed_date, expected_date, milestone_id)
        VALUES (${value.name}, ${value.type}, ${value.completed},
            to_date(${value.completedDate}, 'MM/DD/YYYY'),
            to_date(${value.expectedDate}, 'MM/YYYY'), ${value.milestoneId})`;
}

export async function updateCredentialById(
    id: number,
    value: CredentialInput
): Promise<boolean> {
    const sql = getDatabase();
    const rows = await sql`UPDATE credentials SET name = ${value.name}, type = ${value.type},
        completed = ${value.completed}, completed_date = to_date(${value.completedDate}, 'MM/DD/YYYY'),
        expected_date = to_date(${value.expectedDate}, 'MM/YYYY'), milestone_id = ${value.milestoneId}
        WHERE id = ${id} RETURNING id`;
    return rows.length === 1;
}

export async function deleteCredentialById(id: number): Promise<boolean> {
    const sql = getDatabase();
    const rows = await sql`DELETE FROM credentials WHERE id = ${id} RETURNING id`;
    return rows.length === 1;
}
