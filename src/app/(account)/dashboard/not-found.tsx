import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function DashboardNotFound() {
    return (
        <RouteNotFound
            title="Dashboard not found"
            description="The portfolio dashboard is unavailable."
            backHref="/"
            backLabel="Back to home"
        />
    );
}
