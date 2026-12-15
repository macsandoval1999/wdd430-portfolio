import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function OpenSourceProjectsNotFound() {
    return (
        <RouteNotFound
            title="Open-source projects not found"
            description="The open-source project list is unavailable."
            backHref="/projects"
            backLabel="Back to projects"
        />
    );
}
