import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);

function load(path, dependencies = {}) {
    const source = readFileSync(new URL(path, import.meta.url), "utf8");
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS },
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

const { CredentialSchema, MilestoneSchema } = load("../src/lib/about/about-schemas.ts");
const credential = {
    name: "Certificate", type: "certificate", completed: true,
    completedDate: "02/29/2024", expectedDate: null, milestoneId: null,
};
const milestone = {
    title: "Course", milestoneId: null, courseName: "Course", certificationName: null,
    description: "Description", keyWords: ["SQL"], projectLink: "/projects",
    milestoneType: "course", completionDate: "02-29-2024",
};

test("about schemas validate calendar dates, nulls and links", () => {
    assert.equal(CredentialSchema.safeParse(credential).success, true);
    assert.equal(CredentialSchema.safeParse({ ...credential, completedDate: "02/29/2023" }).success, false);
    assert.equal(CredentialSchema.safeParse({ ...credential, completedDate: null }).success, false);
    assert.equal(CredentialSchema.safeParse({ ...credential, completed: false, completedDate: null, expectedDate: "13/2027" }).success, false);
    assert.equal(MilestoneSchema.safeParse(milestone).success, true);
    assert.equal(MilestoneSchema.safeParse({ ...milestone, completionDate: "04-31-2024" }).success, false);
    assert.equal(MilestoneSchema.safeParse({ ...milestone, projectLink: "javascript:alert(1)" }).success, false);
    assert.equal(MilestoneSchema.safeParse({ ...milestone, projectLink: "//example.com" }).success, false);
});

test("account routes require the configured owner, while public routes remain accessible", () => {
    const { authConfig } = load("../src/lib/auth/auth.config.ts");
    const previous = process.env.OWNER_EMAIL;
    process.env.OWNER_EMAIL = "owner@example.test";
    try {
        const authorize = (path, email) => {
            let auth = null;
            if (email) auth = { user: { email } };
            return authConfig.callbacks.authorized({
                auth,
                request: { nextUrl: new URL(`https://example.test${path}`) },
            });
        };
        for (const path of ["/dashboard", "/dashboard/other", "/projects/create", "/projects/3/edit", "/about/create", "/about/3/edit"]) {
            assert.equal(authorize(path), false);
            assert.equal(authorize(path, "other@example.test"), false);
            assert.equal(authorize(path, "owner@example.test"), true);
        }
        assert.equal(authorize("/projects"), true);
        assert.equal(authorize("/about"), true);
        assert.equal(authorize("/login", "owner@example.test").headers.get("location"), "https://example.test/dashboard");
    } finally {
        if (previous === undefined) delete process.env.OWNER_EMAIL;
        else process.env.OWNER_EMAIL = previous;
    }
});

test("about API writes reject anonymous users and validate owner input", async () => {
    let owner = false;
    let writes = 0;
    const { createAboutController } = load("../src/lib/about/controllers/about-controller.ts", {
        "@/lib/auth/owner": { isOwner: async () => owner },
        "../about-validation": { parseId: (value) => {
            if (/^\d+$/.test(value) && Number(value) > 0) return Number(value);
            return null;
        } },
    });
    const controller = createAboutController("credential", CredentialSchema, {
        get: async () => null,
        insert: async () => { writes++; },
        update: async () => false,
        delete: async () => false,
    });
    const request = (body) => new Request("http://localhost/api/credentials", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
    });
    assert.equal((await controller.create(request(credential))).status, 401);
    assert.equal(writes, 0);
    owner = true;
    assert.equal((await controller.create(request({ ...credential, completedDate: "02/30/2024" }))).status, 400);
    assert.equal(writes, 0);
    assert.equal((await controller.create(request(credential))).status, 201);
    assert.equal(writes, 1);
    assert.equal((await controller.delete(request(credential), { params: Promise.resolve({ id: "1" }) })).status, 404);
});
