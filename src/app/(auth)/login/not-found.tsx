import RouteNotFound from "@/src/components/behaviors/RouteNotFound";

export default function LoginNotFound() {
    return (
        <RouteNotFound
            title="Sign-in page not found"
            description="The owner sign-in page is unavailable."
            backHref="/"
            backLabel="Back to home"
        />
    );
}
