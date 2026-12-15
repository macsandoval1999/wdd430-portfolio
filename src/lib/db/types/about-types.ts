export type CredentialType = "certificate" | "degree";
export type MilestoneType = "course" | "certification" | "degree";
export type CredentialSymbolType = CredentialType | "course";
export type AboutKind = "credential" | "milestone";
export type AboutFormField =
    | "name"
    | "type"
    | "completed"
    | "completedDate"
    | "expectedDate"
    | "title"
    | "milestoneId"
    | "courseName"
    | "certificationName"
    | "description"
    | "keyWords"
    | "projectLink"
    | "milestoneType"
    | "completionDate";
