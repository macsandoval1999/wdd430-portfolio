import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function CreateAboutNotFound() {
    return (
        <RouteNotFound
            title="Item type not found"
            description="Choose a credential or milestone to create from the dashboard."
            backHref="/dashboard"
            backLabel="Back to dashboard"
        />
    );
}
