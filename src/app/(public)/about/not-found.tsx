import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function AboutNotFound() {
    return (
        <RouteNotFound
            title="About page not found"
            description="The requested portfolio background is unavailable."
            backHref="/"
            backLabel="Back to home"
        />
    );
}
