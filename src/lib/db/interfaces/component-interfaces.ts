export interface SubNavLinkItem {
    href: string;
    label: string;
}

export interface SubNavLinksProps {
    links: SubNavLinkItem[];
    label: string;
}

export interface SectionLoadingProps {
    label: string;
    variant: "projects" | "credentials" | "milestones" | "rows" | "form" | "search" | "browse-search";
}
import type { ReactNode } from "react";

export interface ChildrenProps {
    children: ReactNode;
}

export interface OwnerNavigationProps {
    ownerNavigation: ReactNode;
}

export interface ErrorBoundaryProps {
    error: unknown;
    retry: () => void;
}

export interface RouteMessageProps {
    title: string;
    description: string;
    backHref: string;
    backLabel: string;
}

export interface RouteErrorProps extends ErrorBoundaryProps, RouteMessageProps {}

export interface DashboardSectionProps extends ChildrenProps {
    id: string;
    title: string;
    action?: ReactNode;
    className?: string;
}

export interface SkeletonCardProps {
    variant: SectionLoadingProps["variant"];
}

