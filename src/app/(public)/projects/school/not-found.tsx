import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function SchoolProjectsNotFound() {
    return (
        <RouteNotFound
            title="School projects not found"
            description="The school project list is unavailable."
            backHref="/projects"
            backLabel="Back to projects"
        />
    );
}
