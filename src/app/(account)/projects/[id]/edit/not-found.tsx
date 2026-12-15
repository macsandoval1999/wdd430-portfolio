import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function EditProjectNotFound() {
    return (
        <RouteNotFound
            title="Project not found"
            description="The project you are trying to edit does not exist or is no longer available."
            backHref="/dashboard"
            backLabel="Back to dashboard"
        />
    );
}
