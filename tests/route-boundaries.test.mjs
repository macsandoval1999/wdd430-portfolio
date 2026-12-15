import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);
const app = join(process.cwd(), "src", "app");

function load(path, dependencies = {}) {
    const source = readFileSync(path, "utf8");
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    const loaded = { exports: {} };
    new Function("require", "module", "exports", code)(
        (name) => {
            if (name in dependencies) return dependencies[name];
            if (name.startsWith("@/") || name === "next/link" || name === "next/image") {
                return { default: () => null, __esModule: true };
            }
            return require(name);
        },
        loaded,
        loaded.exports
    );
    return loaded.exports;
}

function pages(dir) {
    const found = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) found.push(...pages(path));
        else if (entry.name === "page.tsx") found.push(path);
    }
    return found;
}

test("each page has its own metadata and specific error and not-found messages", () => {
    const metadata = load(join(process.cwd(), "src", "lib", "utils", "metadata.ts"));
    const titles = new Set();
    for (const page of pages(app)) {
        const pageName = relative(app, page);
        const { metadata: pageMetadata } = load(page, { "@/src/lib/utils/metadata": metadata });
        assert.ok(pageMetadata.title, `${pageName} has a title`);
        assert.ok(pageMetadata.description, `${pageName} has a description`);
        const dir = dirname(page);
        const error = load(join(dir, "error.tsx")).default({ error: new Error("test"), retry() {} });
        const notFound = load(join(dir, "not-found.tsx")).default();
        for (const result of [error, notFound]) {
            assert.ok(result.props.title, `${pageName} has a fallback title`);
            assert.ok(result.props.description, `${pageName} has a fallback description`);
            assert.ok(result.props.backHref.startsWith("/"), `${pageName} has a recovery link`);
        }
        assert.ok(!titles.has(error.props.title), `${pageName} has a distinct error message`);
        titles.add(error.props.title);
    }
});

test("public page metadata uses the page's title, description and URL for sharing", () => {
    const metadata = load(join(process.cwd(), "src", "lib", "utils", "metadata.ts"));
    const routes = [
        ["(public)/about/page.tsx", "/about"],
        ["(public)/projects/page.tsx", "/projects"],
        ["(public)/projects/all/page.tsx", "/projects/all"],
        ["(public)/projects/school/page.tsx", "/projects/school"],
        ["(public)/projects/opensource/page.tsx", "/projects/opensource"],
    ];
    for (const [file, path] of routes) {
        const { metadata: page } = load(join(app, file), { "@/src/lib/utils/metadata": metadata });
        assert.equal(page.alternates.canonical, path);
        assert.equal(page.openGraph.url, path);
        assert.equal(page.openGraph.description, page.description);
        assert.equal(page.twitter.description, page.description);
        assert.ok(page.openGraph.title.includes(page.title));
        assert.ok(page.twitter.title.includes(page.title));
    }
});

test("owner and sign-in layouts discourage indexing", () => {
    for (const group of ["(account)", "(auth)"]) {
        const { metadata } = load(join(app, group, "layout.tsx"));
        assert.equal(metadata.robots.index, false);
        assert.equal(metadata.robots.follow, false);
    }
});

test("route error presents a safe message and invokes retry", () => {
    let retries = 0;
    const RouteError = load(join(process.cwd(), "src", "components", "behaviors", "RouteError.tsx"), {
        react: { ...React, useEffect() {} },
        "next/link": { default: ({ href, children }) => React.createElement("a", { href }, children), __esModule: true },
    }).default;
    const tree = RouteError({
        error: new Error("private diagnostic"),
        retry: () => { retries++; },
        title: "Could not load projects",
        description: "Please try again.",
        backHref: "/projects",
        backLabel: "Back to projects",
    });
    const html = renderToStaticMarkup(tree);
    assert.match(html, /Could not load projects/);
    assert.doesNotMatch(html, /private diagnostic/);
    function findButton(element) {
        if (!React.isValidElement(element)) return null;
        if (element.type === "button") return element;
        for (const child of React.Children.toArray(element.props.children)) {
            const button = findButton(child);
            if (button) return button;
        }
        return null;
    }
    findButton(tree).props.onClick();
    assert.equal(retries, 1);
});
