import { notFound } from "next/navigation";
import ProjectForm from "@/src/components/projects/ProjectForm";
import { updateProject } from "@/src/lib/actions/projects-actions";
import { requirePageOwner } from "@/lib/auth/owner";
import { getProjectById } from "@/src/lib/db/models/projects-models";
import { parseProjectId } from "@/src/lib/utils/projects-validation";
import type { ProjectRouteContext } from "@/src/lib/db/interfaces/projects-interfaces";

export default async function EditProjectLoader({ params }: ProjectRouteContext) {
    await requirePageOwner();
    const { id } = await params;
    const projectId = parseProjectId(id);
    if (projectId === null || projectId > 2147483647) {
        notFound();
    }
    const project = await getProjectById(projectId);
    if (!project) {
        notFound();
    }

    return <ProjectForm action={updateProject.bind(null, id)} project={project} />;
}
