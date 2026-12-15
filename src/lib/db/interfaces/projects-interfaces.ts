import type {
    ProjectFilter,
    ProjectOrder,
    ProjectSort,
    ProjectType,
} from "../types/projects-types";

export interface ProjectFormInput {
    title: string;
    description: string;
    type: ProjectType;
    technologies: string;
    website: string;
    repository: string;
    course: string;
    lastUpdated: string;
}

export interface ProjectFormState {
    errors: string[];
    fieldErrors?: Partial<Record<keyof ProjectFormInput, string[]>>;
}

export interface Project {
    id: number;
    title: string;
    description: string;
    type: ProjectType;
    technologies: string[];
    website?: string | null;
    repository?: string | null;
    course?: string | null;
    last_updated: string;
}

export interface ProjectCardProps extends Project {
    manage?: boolean;
}

export interface DeleteProjectButtonProps {
    id: number;
    title: string;
}

export interface ProjectRouteContext {
    params: Promise<{ id: string }>;
}

export interface ProjectPageProps {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export interface ProjectSearchOptions {
    type?: ProjectFilter;
    sort?: ProjectSort;
    order?: ProjectOrder;
}

export interface ProjectListLoaderProps {
    type?: ProjectType;
    limit?: number;
    emptyState?: {
        title: string;
        description: string;
    };
}

export interface ProjectSearchLoaderProps {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
    fixedType?: ProjectType;
    showBrowseFilters?: boolean;
}

export interface ProjectSearchProps {
    query: string;
    projectType: ProjectFilter;
    sort: ProjectSort;
    order: ProjectOrder;
    showBrowseFilters?: boolean;
}

export interface ProjectResultsLoaderProps {
    pathname: string;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
    fixedType?: ProjectType;
    emptyState?: {
        title: string;
        description: string;
    };
}

export interface ProjectPaginationProps {
    currentPage: number;
    totalPages: number;
}

export interface ProjectListProps {
    projects: Project[];
    limit?: number;
    manage?: boolean;
    emptyState?: {
        title: string;
        description: string;
    };
}

export interface ProjectFormProps {
    action: (
        state: ProjectFormState,
        formData: FormData
    ) => Promise<ProjectFormState>;
    project?: Project;
}