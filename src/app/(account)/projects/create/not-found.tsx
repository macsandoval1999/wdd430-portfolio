import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function CreateProjectNotFound() {
    return (
        <RouteNotFound
            title="Project creation page not found"
            description="The form for adding a project is unavailable."
            backHref="/dashboard"
            backLabel="Back to dashboard"
        />
    );
}
