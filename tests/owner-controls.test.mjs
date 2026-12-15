import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);

function load(path, dependencies = {}) {
    const source = readFileSync(new URL(path, import.meta.url), "utf8");
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    const loaded = { exports: {} };
    new Function("require", "module", "exports", code)(
        (name) => {
            if (name in dependencies) return dependencies[name];
            return require(name);
        },
        loaded,
        loaded.exports
    );
    return loaded.exports;
}

function Link({ href, children, ...props }) {
    return React.createElement("a", { href, ...props }, children);
}
function Delete({ name, title }) {
    return React.createElement("button", null, `Delete ${name || title}`);
}

const aboutActions = load("../src/components/about/AboutCardActions.tsx", {
    "next/link": { default: Link, __esModule: true },
    "./DeleteAboutButton": { default: Delete, __esModule: true },
}).default;
const aboutDependencies = {
    "./CredentialSymbol": { default: () => null, __esModule: true },
    "./AboutCardActions": { default: aboutActions, __esModule: true },
};
const CredentialCard = load("../src/components/about/CredentialCard.tsx", aboutDependencies).default;
const MilestoneCard = load("../src/components/about/MilestoneCard.tsx", aboutDependencies).default;
const ProjectCard = load("../src/components/projects/ProjectCard.tsx", {
    "next/link": { default: Link, __esModule: true },
    "./DeleteProjectButton": { default: Delete, __esModule: true },
}).default;

const credential = {
    id: 7, name: "Certificate", type: "certificate", completed: true,
    completedDate: "01/01/2025", expectedDate: null, milestoneId: "certificate",
};
const milestone = {
    id: 8, title: "Course", milestoneId: null, courseName: null,
    certificationName: null, description: "Description", keyWords: [],
    projectLink: null, milestoneType: "course", completionDate: "01-01-2025",
    milestoneNumber: 1,
};
const project = {
    id: 9, title: "Project", description: "Description", technologies: ["SQL"],
    last_updated: "01/01/2025",
};

test("owner card controls are absent for visitors and present for each item type", () => {
    for (const [component, props, editPath] of [
        [CredentialCard, { credential }, "/about/7/edit?kind=credential"],
        [MilestoneCard, milestone, "/about/8/edit?kind=milestone"],
        [ProjectCard, project, "/projects/9/edit"],
    ]) {
        const visitor = renderToStaticMarkup(React.createElement(component, props));
        const owner = renderToStaticMarkup(React.createElement(component, { ...props, manage: true }));
        assert.doesNotMatch(visitor, /Delete|\/edit/);
        assert.ok(owner.includes(editPath));
        assert.match(owner, /Delete/);
    }
});

test("linked credentials keep management controls outside the milestone link", () => {
    const guest = renderToStaticMarkup(React.createElement(CredentialCard, { credential }));
    const owner = renderToStaticMarkup(React.createElement(CredentialCard, { credential, manage: true }));
    assert.match(guest, /^<a href="#certificate"/);
    assert.match(owner, /href="#certificate"[^>]*>.*<\/a><div[^>]*>.*\/about\/7\/edit/);
});

test("owner navigation only renders for an owner", async () => {
    let owner = false;
    const OwnerNavigation = load("../src/components/layout/OwnerNavigation.tsx", {
        "@/lib/auth/owner": { isOwner: async () => owner },
        "@/src/lib/actions/auth-actions": { logout: async () => {} },
        "./NavLinks": { DashboardNavLink: () => React.createElement("li", null, "Dashboard") },
    }).default;
    assert.equal(await OwnerNavigation(), null);
    owner = true;
    const html = renderToStaticMarkup(await OwnerNavigation());
    assert.match(html, /Sign out/);
    assert.match(html, /<form/);
});

test("dashboard navigation highlights only dashboard routes", () => {
    let pathname = "/dashboard";
    const { DashboardNavLink } = load("../src/components/layout/NavLinks.tsx", {
        "next/link": { default: Link, __esModule: true },
        "next/navigation": { usePathname: () => pathname },
        "./MobileMenu": { default: ({ children }) => children, __esModule: true },
    });
    for (const path of ["/dashboard", "/dashboard/settings"]) {
        pathname = path;
        const html = renderToStaticMarkup(React.createElement(DashboardNavLink));
        assert.match(html, /aria-current="page"/);
        assert.match(html, /bg-accent/);
    }
    for (const path of ["/", "/projects", "/dashboard-other"]) {
        pathname = path;
        const html = renderToStaticMarkup(React.createElement(DashboardNavLink));
        assert.doesNotMatch(html, /aria-current/);
        assert.doesNotMatch(html, /bg-accent/);
    }
});

test("dashboard projects use management rows rather than project cards", async () => {
    const DashboardSection = load("../src/components/dashboard/DashboardSection.tsx").default;
    const { ProjectRows } = load("../src/components/dashboard/DashboardRows.tsx", {
        "next/link": { default: Link, __esModule: true },
        "@/src/lib/db/models/projects-models": { getAllProjects: async () => [project] },
        "@/components/projects/DeleteProjectButton": { default: Delete, __esModule: true },
        "@/src/lib/db/models/credentials-model": { getAllCredentials: async () => [] },
        "@/src/lib/db/models/milestones-model": { getAllMilestones: async () => [] },
        "@/components/about/DeleteAboutButton": { default: Delete, __esModule: true },
        "@/lib/auth/owner": { requirePageOwner: async () => {} },
    });
    const html = renderToStaticMarkup(React.createElement(DashboardSection, {
        id: "projects",
        title: "Your projects",
        action: React.createElement(Link, { href: "/projects/create" }, "Add project"),
    }, await ProjectRows()));
    assert.match(html, /id="projects-heading".*href="\/projects\/create"[^>]*>Add project<\/a>.*id="projects-content"/);
    assert.match(html, /id="projects-content"[^>]*>.*<ul[^>]*><li[^>]*>.*Project/);
    assert.match(html, /href="\/projects\/9\/edit"/);
    assert.match(html, /Delete Project/);
    assert.doesNotMatch(html, /<article/);
});

test("dashboard section toggles the content and its accessibility state", () => {
    let open = true;
    const DashboardSection = load("../src/components/dashboard/DashboardSection.tsx", {
        react: {
            ...React,
            useState: () => [open, (update) => { open = update(open); }],
        },
    }).default;

    function find(element, predicate) {
        if (!React.isValidElement(element)) return null;
        if (predicate(element)) return element;
        for (const child of React.Children.toArray(element.props.children)) {
            const result = find(child, predicate);
            if (result) return result;
        }
        return null;
    }

    const props = { id: "credentials", title: "Credentials", children: React.createElement("a", { href: "/edit" }, "Edit") };
    let tree = DashboardSection(props);
    let button = find(tree, (element) => element.type === "button");
    let content = find(tree, (element) => element.props.id === "credentials-content");
    assert.equal(button.props["aria-expanded"], true);
    assert.equal(button.props["aria-controls"], "credentials-content");
    assert.equal(content.props.inert, false);
    button.props.onClick();
    tree = DashboardSection(props);
    button = find(tree, (element) => element.type === "button");
    content = find(tree, (element) => element.props.id === "credentials-content");
    assert.equal(button.props["aria-expanded"], false);
    assert.equal(content.props["aria-hidden"], true);
    assert.equal(content.props.inert, true);
    button.props.onClick();
    tree = DashboardSection(props);
    content = find(tree, (element) => element.props.id === "credentials-content");
    assert.equal(content.props.inert, false);
});
