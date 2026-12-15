import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import React from "react";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../src/lib/utils/date-input.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const loaded = { exports: {} };
new Function("exports", code)(loaded.exports);
const { formatDate, formatDateInput, handleDateKeyDown } = loaded.exports;

function createInput(value = "", cursor = value.length) {
    return {
        value,
        selectionStart: cursor,
        selectionEnd: cursor,
        setSelectionRange(start, end) {
            this.selectionStart = start;
            this.selectionEnd = end;
        },
    };
}

function type(input, value, monthOnly = false) {
    const position = input.selectionStart;
    input.value = input.value.slice(0, position) + value + input.value.slice(input.selectionEnd);
    input.setSelectionRange(position + value.length, position + value.length);
    formatDateInput(input, monthOnly);
}

function key(input, key, monthOnly = false) {
    let prevented = false;
    const handled = handleDateKeyDown({
        key,
        currentTarget: input,
        preventDefault() { prevented = true; },
    }, monthOnly);
    assert.equal(prevented, handled);
    return handled;
}

test("full dates insert separators and accept at most eight digits", () => {
    const input = createInput();
    const expected = ["1", "12/", "12/3", "12/34/", "12/34/5", "12/34/56", "12/34/567", "12/34/5678"];
    for (const [index, digit] of [..."12345678"].entries()) {
        type(input, digit);
        assert.equal(input.value, expected[index]);
    }
    type(input, "9a");
    assert.equal(input.value, "12/34/5678");
    assert.equal(formatDate("0a1-0b2-2025extra"), "01/02/2025");
});

test("month/year dates accept six digits and editing works across separators", () => {
    const month = createInput();
    type(month, "01202599", true);
    assert.equal(month.value, "01/2025");
    month.setSelectionRange(3, 3);
    assert.equal(key(month, "Backspace", true), true);
    assert.equal(month.value, "02/025");
    assert.equal(month.selectionStart, 1);

    const full = createInput("12/34/5678", 2);
    assert.equal(key(full, "Delete"), true);
    assert.equal(full.value, "12/45/678");
    assert.equal(full.selectionStart, 3);
    assert.equal(key(full, "ArrowLeft"), false);
});

test("project and about forms use date formatting for every date field", () => {
    let projectValues;
    const dependencies = {
        react: {
            useActionState: () => [{ errors: [] }, () => {}, false],
            useState: (initial) => {
                projectValues = initial;
                return [initial, (update) => { projectValues = update(projectValues); }];
            },
        },
        "next/link": { default: () => null, __esModule: true },
        "@/src/lib/actions/about-actions": { saveAbout: () => {} },
        "@/src/lib/utils/date-input": loaded.exports,
    };
    function loadForm(path) {
        const formSource = readFileSync(new URL(path, import.meta.url), "utf8");
        const compiled = ts.transpileModule(formSource, {
            compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
        }).outputText;
        const formModule = { exports: {} };
        new Function("require", "module", "exports", compiled)(
            (name) => {
                if (name in dependencies) return dependencies[name];
                return require(name);
            },
            formModule,
            formModule.exports
        );
        return formModule.exports.default;
    }
    function findField(element, name) {
        if (!React.isValidElement(element)) return null;
        if (element.type === "input" && element.props.name === name) return element;
        for (const child of React.Children.toArray(element.props.children)) {
            const found = findField(child, name);
            if (found) return found;
        }
        return null;
    }
    const ProjectForm = loadForm("../src/components/projects/ProjectForm.tsx");
    const AboutForm = loadForm("../src/components/about/AboutForm.tsx");
    const project = findField(ProjectForm({ action: () => {} }), "lastUpdated");
    const credentialForm = AboutForm({ kind: "credential" });
    const completed = findField(credentialForm, "completedDate");
    const expected = findField(credentialForm, "expectedDate");
    const milestone = findField(AboutForm({
        kind: "milestone",
        item: { id: 1, milestoneType: "course", completionDate: "02-29-2024", keyWords: [] },
    }), "completionDate");

    assert.equal(milestone.props.defaultValue, "02/29/2024");
    for (const [field, raw, formatted] of [
        [project, "123456789", "12/34/5678"],
        [completed, "123456789", "12/34/5678"],
        [expected, "123456789", "12/3456"],
        [milestone, "123456789", "12/34/5678"],
    ]) {
        assert.equal(field.props.inputMode, "numeric");
        const input = createInput(raw);
        field.props.onChange({ currentTarget: input });
        assert.equal(input.value, formatted);
    }
    assert.equal(projectValues.lastUpdated, "12/34/5678");
});
