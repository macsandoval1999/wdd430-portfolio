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
        "@/lib/auth/auth-actions": { logout: async () => {} },
    }).default;
    assert.equal(await OwnerNavigation(), null);
    owner = true;
    const html = renderToStaticMarkup(await OwnerNavigation());
    assert.match(html, /Sign out/);
    assert.match(html, /<form/);
});

test("dashboard projects use management rows rather than project cards", async () => {
    const Dashboard = load("../src/app/(account)/dashboard/page.tsx", {
        "next/link": { default: Link, __esModule: true },
        "@/lib/projects/models/projects-models": { getAllProjects: async () => [project] },
        "@/components/projects/DeleteProjectButton": { default: Delete, __esModule: true },
        "@/lib/auth/auth-actions": { logout: async () => {} },
        "@/lib/about/models/credentials-model": { getAllCredentials: async () => [] },
        "@/lib/about/models/milestones-model": { getAllMilestones: async () => [] },
        "@/components/about/DeleteAboutButton": { default: Delete, __esModule: true },
    }).default;
    const html = renderToStaticMarkup(await Dashboard());
    assert.match(html, /Your projects<\/h2><ul[^>]*><li[^>]*>.*Project/);
    assert.match(html, /href="\/projects\/9\/edit"/);
    assert.match(html, /Delete Project/);
    assert.doesNotMatch(html, /<article/);
});
