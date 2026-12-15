import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function HomeNotFound() {
    return (
        <RouteNotFound
            title="Home page not found"
            description="The portfolio home page is unavailable."
            backHref="/projects"
            backLabel="Browse projects"
        />
    );
}
