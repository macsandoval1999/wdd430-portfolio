import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function AllProjectsNotFound() {
    return (
        <RouteNotFound
            title="Project list not found"
            description="The list of all projects is unavailable."
            backHref="/projects"
            backLabel="Back to projects"
        />
    );
}
