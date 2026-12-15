import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { PassThrough } from "node:stream";
import test from "node:test";
import React from "react";
import { renderToPipeableStream } from "react-dom/server";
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

function initialChunk(element, expected) {
    return new Promise((resolve, reject) => {
        const output = new PassThrough();
        let html = "";
        const timeout = setTimeout(() => {
            stream.abort();
            reject(new Error(`Missing streamed content: ${expected.filter((value) => !html.includes(value)).join(", ")}`));
        }, 2000);
        const stream = renderToPipeableStream(element, {
            onShellReady() {
                output.on("data", (chunk) => {
                    html += chunk.toString();
                    if (expected.every((value) => html.includes(value))) {
                        clearTimeout(timeout);
                        resolve(html);
                        stream.abort();
                    }
                });
                stream.pipe(output);
            },
            onShellError: reject,
            onError() {},
        });
    });
}

test("account shells and section fallbacks stream while authentication and data are pending", async () => {
    const pending = new Promise(() => {});
    const requirePageOwner = () => pending;
    function Waiting() { throw pending; }
    function Link({ children }) { return React.createElement("a", null, children); }

    const AccountLayout = load("../src/app/(account)/layout.tsx", {
        "@/lib/auth/owner": { requirePageOwner },
    }).default;
    const SectionLoading = load("../src/components/behaviors/SectionLoading.tsx").default;
    const DashboardSection = load("../src/components/dashboard/DashboardSection.tsx").default;
    const Dashboard = load("../src/app/(account)/dashboard/page.tsx", {
        "next/link": { default: Link, __esModule: true },
        "@/components/dashboard/DashboardSection": { default: DashboardSection, __esModule: true },
        "@/components/behaviors/SectionLoading": { default: SectionLoading, __esModule: true },
        "@/components/dashboard/DashboardRows": {
            ProjectRows: Waiting, CredentialRows: Waiting, MilestoneRows: Waiting,
        },
    }).default;
    const projectPage = load("../src/app/(account)/projects/[id]/edit/page.tsx", {
        "@/src/components/projects/EditProjectLoader": { default: Waiting, __esModule: true },
        "@/src/components/behaviors/SectionLoading": { default: SectionLoading, __esModule: true },
    }).default;
    const aboutPage = load("../src/app/(account)/about/[id]/edit/page.tsx", {
        "@/src/components/about/EditAboutLoader": { default: Waiting, __esModule: true },
        "@/components/behaviors/SectionLoading": { default: SectionLoading, __esModule: true },
    }).default;

    for (const [page, heading, labels] of [
        [React.createElement(Dashboard), "Dashboard", ["Loading projects...", "Loading credentials...", "Loading milestones..."]],
        [React.createElement(projectPage, { params: pending }), "Edit project", ["Loading project..."]],
        [React.createElement(aboutPage, { params: pending, searchParams: pending }), "Edit portfolio item", ["Loading form..."]],
    ]) {
        const html = await initialChunk(React.createElement(AccountLayout, null, page), [heading, ...labels]);
        assert.ok(html.includes(heading));
        for (const label of labels) assert.ok(html.includes(label));
        assert.doesNotMatch(html, /Loading account/);
    }
});

test("account data loaders authorize before any database read", async () => {
    let owner = false;
    let reads = 0;
    const requirePageOwner = async () => {
        if (!owner) throw new Error("Unauthorized");
    };
    const read = async () => { reads++; return []; };
    const readItem = async () => { reads++; return { id: 1 }; };
    const dashboard = load("../src/components/dashboard/DashboardRows.tsx", {
        "next/link": { default: () => null, __esModule: true },
        "@/components/projects/DeleteProjectButton": { default: () => null, __esModule: true },
        "@/components/about/DeleteAboutButton": { default: () => null, __esModule: true },
        "@/lib/auth/owner": { requirePageOwner },
        "@/src/lib/db/models/projects-models": { getAllProjects: read },
        "@/src/lib/db/models/credentials-model": { getAllCredentials: read },
        "@/src/lib/db/models/milestones-model": { getAllMilestones: read },
    });
    const projectLoader = load("../src/components/projects/EditProjectLoader.tsx", {
        "next/navigation": { notFound: () => { throw new Error("Not found"); } },
        "@/src/components/projects/ProjectForm": { default: () => null, __esModule: true },
        "@/src/lib/actions/projects-actions": { updateProject: async () => {} },
        "@/lib/auth/owner": { requirePageOwner },
        "@/src/lib/db/models/projects-models": { getProjectById: readItem },
        "@/src/lib/utils/projects-validation": { parseProjectId: Number },
    }).default;
    const aboutLoader = load("../src/components/about/EditAboutLoader.tsx", {
        "next/navigation": { notFound: () => { throw new Error("Not found"); } },
        "@/components/about/AboutForm": { default: () => null, __esModule: true },
        "@/lib/auth/owner": { requirePageOwner },
        "@/src/lib/utils/about-validation": { parseId: Number },
        "@/src/lib/db/models/credentials-model": { getCredentialById: readItem },
        "@/src/lib/db/models/milestones-model": { getMilestoneById: readItem },
    }).default;
    const params = Promise.resolve({ id: "1" });
    const calls = [
        () => dashboard.ProjectRows(),
        () => dashboard.CredentialRows(),
        () => dashboard.MilestoneRows(),
        () => projectLoader({ params }),
        () => aboutLoader({ params, searchParams: Promise.resolve({ kind: "credential" }) }),
        () => aboutLoader({ params, searchParams: Promise.resolve({ kind: "milestone" }) }),
    ];
    for (const call of calls) await assert.rejects(call(), /Unauthorized/);
    assert.equal(reads, 0);
    owner = true;
    for (const call of calls) await call();
    assert.equal(reads, calls.length);
});

test("page authorization redirects non-owners and permits the owner", async () => {
    let email = "other@example.test";
    const previous = process.env.OWNER_EMAIL;
    process.env.OWNER_EMAIL = "owner@example.test";
    try {
        const { requirePageOwner } = load("../src/lib/auth/owner.ts", {
            "@/src/lib/auth/auth": { auth: async () => ({ user: { email } }) },
            "next/server": { connection: async () => {} },
            "next/navigation": { redirect: (path) => { throw new Error(`Redirect ${path}`); } },
        });
        await assert.rejects(requirePageOwner(), /Redirect \/login/);
        email = "owner@example.test";
        await requirePageOwner();
    } finally {
        if (previous === undefined) delete process.env.OWNER_EMAIL;
        else process.env.OWNER_EMAIL = previous;
    }
});
