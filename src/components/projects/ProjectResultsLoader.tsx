/* NOTE:
    This async Server Component prepares the paginated project results for the project listing pages.
    It validates search parameters, fetches the matching projects and page count, and passes them to ProjectList and ProjectPagination.
    If the requested page is beyond the available pages, it redirects to the last page while preserving the active search and filters.
    ProjectSearch and ProjectResults do not call each other. ProjectSearch updates the URL when the user searches or changes a filter.
    Next.js then supplies the updated searchParams to the page, which passes them to ProjectResults to fetch and display the matching projects.
*/

/****** IMPORTS ******/
// redirect navigates to a valid page when the requested page is out of range.
import { redirect } from "next/navigation";
// ProjectList displays the projects, and ProjectPagination provides the page navigation.
import ProjectList from "./ProjectList";
import ProjectPagination from "./ProjectPagination";
// The model retrieves filtered projects and their page count.
import {
    getFilteredProjects,
    getProjectsPageCount,
} from "@/src/lib/db/models/projects-models";
import { isOwner } from "@/lib/auth/owner";
// These helpers validate the URL parameters and provide defaults when needed.
import {
    parseProjectFilter,
    parseProjectOrder,
    parseProjectPage,
    parseProjectSearchQuery,
    parseProjectSort,
} from "@/src/lib/utils/projects-validation";
// ProjectType defines the valid fixed project types.
import type { ProjectResultsLoaderProps } from "@/src/lib/db/interfaces/projects-interfaces";

/***** The ProjectResultsLoader component *****/
// Load the current page of projects and render the list and pagination controls.
export default async function ProjectResultsLoader({
    pathname,
    searchParams,
    fixedType,
    emptyState,
}: ProjectResultsLoaderProps) {
    // Parse the URL values before using them in the project queries.
    const params = await searchParams;
    const query = parseProjectSearchQuery(params.query);
    const page = parseProjectPage(params.page);
    let projectType = parseProjectFilter(params.type);
    // A type-specific page takes precedence over a type supplied in the URL.
    if (fixedType !== undefined) {
        projectType = fixedType;
    }
    const sort = parseProjectSort(params.sort);
    const order = parseProjectOrder(params.order);
    // Load the matching projects and page count, correcting an out-of-range page.
    const [projects, totalPages, manage] = await Promise.all([
        getFilteredProjects(query, page, { type: projectType, sort, order }),
        getProjectsPageCount(query, projectType),
        isOwner(),
    ]);
    let currentPage = page;
    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    // Redirect to the last available page, retaining the non-default search and browse parameters.
    if (page !== currentPage) {
        const params = new URLSearchParams();
        if (query) params.set("query", query);
        if (projectType !== "all") params.set("type", projectType);
        if (sort !== "recently_updated") params.set("sort", sort);
        let defaultOrder = "desc";
        if (sort === "title") {
            defaultOrder = "asc";
        }
        if (order !== defaultOrder) {
            params.set("order", order);
        }
        params.set("page", String(currentPage));
        redirect(`${pathname}?${params.toString()}`);
    }

    // Show a search-specific message when a query has no results; otherwise use the supplied or default message.
    let resultEmptyState = emptyState;
    if (query) {
        resultEmptyState = {
            title: "No matching projects",
            description:
                "Try a different search term or adjust the project filters.",
        };
    } else if (resultEmptyState === undefined) {
        resultEmptyState = {
            title: "No projects to show yet",
            description:
                "There are no projects to display here just yet. Check back later for updates.",
        };
    }

    // ProjectList renders the results or empty state, and ProjectPagination renders the page controls.
    return (
        <>
            <ProjectList
                projects={projects}
                emptyState={resultEmptyState}
                manage={manage}
            />
            <ProjectPagination
                currentPage={currentPage}
                totalPages={totalPages}
            />
        </>
    );
}
