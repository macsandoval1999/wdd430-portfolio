import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function EditAboutNotFound() {
    return (
        <RouteNotFound
            title="Portfolio item not found"
            description="The credential or milestone you are trying to edit does not exist, or its item type is invalid."
            backHref="/dashboard"
            backLabel="Back to dashboard"
        />
    );
}
