import type {
    AboutFormField,
    AboutKind,
    CredentialSymbolType,
    CredentialType,
    MilestoneType,
} from "../types/about-types";

export interface CredentialInput {
    name: string;
    type: CredentialType;
    completed: boolean;
    completedDate: string | null;
    expectedDate: string | null;
    milestoneId: string | null;
}

export interface Credential extends CredentialInput {
    id: number;
}

export interface MilestoneInput {
    title: string;
    milestoneId: string | null;
    courseName: string | null;
    certificationName: string | null;
    description: string;
    keyWords: string[];
    projectLink: string | null;
    milestoneType: MilestoneType;
    completionDate: string;
}

export interface Milestone extends MilestoneInput {
    id: number;
}

export interface AboutFormState {
    errors: string[];
    fieldErrors?: Partial<Record<AboutFormField, string[]>>;
}

export interface AboutFormProps {
    kind: AboutKind;
    item?: Credential | Milestone;
}

export interface AboutCardActionsProps {
    kind: AboutKind;
    id: number;
    name: string;
}

export interface AboutModel<T> {
    get: (id: number) => Promise<unknown>;
    insert: (value: T) => Promise<void>;
    update: (id: number, value: T) => Promise<boolean>;
    delete: (id: number) => Promise<boolean>;
}

export interface CreateAboutContentProps {
    searchParams: Promise<{ kind?: string }>;
}

export interface EditAboutContentProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ kind?: string }>;
}

export interface CredentialListProps {
    credentials: Credential[];
    manage?: boolean;
}

export interface CredentialCardProps {
    credential: Credential;
    manage?: boolean;
}

export interface CredentialSymbolProps {
    type: CredentialSymbolType;
    className?: string;
}

export interface MilestoneListProps {
    milestones: Milestone[];
    manage?: boolean;
}

export interface MilestoneCardProps extends Milestone {
    milestoneNumber: number;
    manage?: boolean;
}

export interface AboutControllerContext {
    params: Promise<{ id: string }>;
}

export interface AboutValidationSuccess<T> {
    success: true;
    data: T;
}

export interface AboutValidationFailure {
    success: false;
    errors: string[];
    formState: AboutFormState;
}

