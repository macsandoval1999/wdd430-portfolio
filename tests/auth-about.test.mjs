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

const { CredentialSchema, MilestoneSchema, parseCredential } = load("../src/lib/db/models/schemas/about-schemas.ts");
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
    const { createAboutController } = load("../src/lib/db/controllers/about-controller.ts", {
        "@/lib/auth/owner": { isOwner: async () => owner },
        "../../utils/about-validation": { parseId: (value) => {
            if (/^\d+$/.test(value) && Number(value) > 0) return Number(value);
            return null;
        } },
    });
    const controller = createAboutController("credential", parseCredential, {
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

test("owner project actions validate before writing through Neon models", async () => {
    let owner = false;
    const queries = [];
    const invalidated = [];
    const sql = async (strings, ...values) => {
        queries.push({ text: strings.join("?"), values });
        return [{ id: 7 }];
    };
    const model = load("../src/lib/db/models/projects-models.ts", {
        "../client": { getDatabase: () => sql },
    });
    const schemas = load("../src/lib/db/models/schemas/projects-schemas.ts");
    const redirect = new Error("redirect");
    const actions = load("../src/lib/actions/projects-actions.ts", {
        "next/cache": { revalidatePath: (path) => invalidated.push(path) },
        "next/navigation": { redirect: () => { throw redirect; } },
        "@/lib/auth/owner": { requireOwner: async () => {
            if (!owner) throw new Error("Unauthorized");
        } },
        "../db/models/projects-models": model,
        "../db/models/schemas/projects-schemas": schemas,
        "../utils/projects-validation": { parseProjectId: (value) => {
            if (/^\d+$/.test(value) && Number(value) > 0) return Number(value);
            return null;
        } },
    });
    const form = new FormData();
    for (const [key, value] of Object.entries({
        title: "Test project", description: "A valid project description",
        type: "school", technologies: "React, SQL", website: "",
        repository: "", course: "", lastUpdated: "02/29/2024",
    })) form.set(key, value);

    await assert.rejects(actions.createProject({ errors: [] }, form), /Unauthorized/);
    owner = true;
    form.set("lastUpdated", "02/29/2023");
    const invalid = await actions.createProject({ errors: [] }, form);
    assert.ok(invalid.fieldErrors.lastUpdated.length);
    assert.equal(queries.length, 0);

    form.set("lastUpdated", "02/29/2024");
    await assert.rejects(actions.createProject({ errors: [] }, form), (error) => error === redirect);
    await assert.rejects(actions.updateProject("7", { errors: [] }, form), (error) => error === redirect);
    await actions.deleteProject("7");
    assert.deepEqual(queries.map((query) => query.text.trim().split(/\s+/)[0]), ["INSERT", "UPDATE", "DELETE"]);
    assert.ok(queries[0].values.includes(JSON.stringify(["React", "SQL"])));
    assert.equal(queries[2].values[0], 7);
    assert.ok(invalidated.includes("/dashboard"));
});

test("about action validates input and writes credentials through the Neon model", async () => {
    const queries = [];
    const sql = async (strings, ...values) => {
        queries.push({ text: strings.join("?"), values });
        return [{ id: 3 }];
    };
    const credentials = load("../src/lib/db/models/credentials-model.ts", {
        "../client": { getDatabase: () => sql },
    });
    const schemas = load("../src/lib/db/models/schemas/about-schemas.ts");
    const redirect = new Error("redirect");
    const actions = load("../src/lib/actions/about-actions.ts", {
        "next/cache": { revalidatePath: () => {} },
        "next/navigation": { redirect: () => { throw redirect; } },
        "@/lib/auth/owner": { requireOwner: async () => {} },
        "../db/models/schemas/about-schemas": schemas,
        "../utils/about-validation": { parseId: (value) => Number(value) || null },
        "../db/models/credentials-model": credentials,
        "../db/models/milestones-model": {},
    });
    const form = new FormData();
    form.set("name", "Certificate");
    form.set("type", "certificate");
    form.set("completed", "on");
    form.set("completedDate", "02/30/2024");
    const invalid = await actions.saveAbout("credential", null, { errors: [] }, form);
    assert.ok(invalid.fieldErrors.completedDate.length);
    assert.equal(queries.length, 0);
    form.set("completedDate", "02/29/2024");
    await assert.rejects(actions.saveAbout("credential", null, { errors: [] }, form), (error) => error === redirect);
    await actions.deleteAbout("credential", 3);
    assert.deepEqual(queries.map((query) => query.text.trim().split(/\s+/)[0]), ["INSERT", "DELETE"]);
    assert.ok(queries[0].values.includes("02/29/2024"));
    assert.equal(queries[1].values[0], 3);
});

test("milestone forms validate slash dates without changing the model or API format", async () => {
    const schemas = load("../src/lib/db/models/schemas/about-schemas.ts");
    const writes = [];
    const redirect = new Error("redirect");
    const actions = load("../src/lib/actions/about-actions.ts", {
        "next/cache": { revalidatePath: () => {} },
        "next/navigation": { redirect: () => { throw redirect; } },
        "@/lib/auth/owner": { requireOwner: async () => {} },
        "../db/models/schemas/about-schemas": schemas,
        "../utils/about-validation": { parseId: (value) => Number(value) || null },
        "../db/models/credentials-model": {},
        "../db/models/milestones-model": { insertMilestone: async (value) => writes.push(value) },
    });
    const form = new FormData();
    form.set("title", "Course");
    form.set("description", "Description");
    form.set("milestoneType", "course");
    form.set("completionDate", "02/30/2024");
    const invalid = await actions.saveAbout("milestone", null, { errors: [] }, form);
    assert.match(invalid.fieldErrors.completionDate[0], /MM\/DD\/YYYY/);
    assert.equal(writes.length, 0);
    form.set("completionDate", "02/29/2024");
    await assert.rejects(actions.saveAbout("milestone", null, { errors: [] }, form), (error) => error === redirect);
    assert.equal(writes[0].completionDate, "02-29-2024");
    assert.equal(schemas.MilestoneSchema.safeParse({ ...milestone, completionDate: "02-29-2024" }).success, true);
});
