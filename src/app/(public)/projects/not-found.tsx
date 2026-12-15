import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function ProjectsNotFound() {
    return (
        <RouteNotFound
            title="Projects page not found"
            description="The projects overview is unavailable."
            backHref="/"
            backLabel="Back to home"
        />
    );
}
