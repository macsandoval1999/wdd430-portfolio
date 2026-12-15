// Connect the collection API methods to the project controller.
export {
    getProjects as GET,
    createProject as POST,
} from "@/src/lib/db/controllers/projects-controller";
