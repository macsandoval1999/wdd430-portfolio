/* NOTE:
    This component fetches projects from the database model and passes them to ProjectList for display.
    This essentially does what the ProjectResults component does, but without pagination or search and filtering. 
    It can be used to dislay all, but it is intended to show only a limited number of recent projects.
    Its purpose is to display a limited preview of projects, not a paginated list.
    In the Home and Projects main page, this component is used to display a limited preview of recent projects.
 */

/****** IMPORTS *****/
// ProjectList is a component we made that displays a list of projects.
import ProjectList from "./ProjectList";
// The model reads project data from the database.
import { getAllProjects } from "@/src/lib/db/models/projects-models";
import { isOwner } from "@/lib/auth/owner";
import type { ProjectListLoaderProps } from "@/src/lib/db/interfaces/projects-interfaces";

// Async Server Component: fetches projects from the database, so wrap it in <Suspense> where it is used.
export default async function ProjectListLoader({
    type,
    limit,
    emptyState,
}: ProjectListLoaderProps) {
    const [projects, manage] = await Promise.all([
        getAllProjects(type),
        isOwner(),
    ]);
    return (
        <ProjectList
            projects={projects}
            limit={limit}
            emptyState={emptyState}
            manage={manage}
        />
    );
}
