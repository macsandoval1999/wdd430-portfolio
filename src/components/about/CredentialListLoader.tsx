import CredentialList from "./CredentialList";
import { getAllCredentials } from "@/src/lib/db/models/credentials-model";
import { isOwner } from "@/lib/auth/owner";

// Async Server Component: fetches credentials from the database, so wrap it in <Suspense> where it is used.
export default async function CredentialListLoader() {
    const [credentials, manage] = await Promise.all([
        getAllCredentials(),
        isOwner(),
    ]);
    return <CredentialList credentials={credentials} manage={manage} />;
}
