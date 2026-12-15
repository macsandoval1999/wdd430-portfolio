// Connect the item API methods to the project controller.
export {
    getProject as GET,
    updateProject as PUT,
    deleteProject as DELETE,
} from "@/src/lib/db/controllers/projects-controller";
