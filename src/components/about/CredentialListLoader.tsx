import CredentialList from "./CredentialList";
import { getDb } from "@/lib/getDb";
import type { Credential } from "@/lib/about/about-types";
import { isOwner } from "@/lib/auth/owner";

// Async Server Component: fetches credentials from the database, so wrap it in <Suspense> where it is used.
export default async function CredentialListLoader() {
    const [response, manage] = await Promise.all([getDb("/api/credentials"), isOwner()]);
    if (!response.ok) throw new Error(`Failed to load credentials (${response.status}).`);
    const credentials: Credential[] = await response.json();
    return <CredentialList credentials={credentials} manage={manage} />;
}
