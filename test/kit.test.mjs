import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { applyPrefix } from "../build.mjs";

const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
const css = read("styles.css");
const code = readdirSync(new URL("../src", import.meta.url)).filter((f) => /\.tsx?$/.test(f)).map(read).join("\n");
const classes = (text, re) => new Set([...text.matchAll(re)].map((m) => m[1]));

test("the prefix replaces classes, variables, attributes and keyframes", () => {
	assert.equal(
		applyPrefix('.uik-tab var(--uik-pill) data-uik-date="" @keyframes uik-menu-in quik-tab', "kt"),
		'.kt-tab var(--kt-pill) data-kt-date="" @keyframes kt-menu-in quik-tab',
	);
});

test("every class in the stylesheet is one of ours or a state", () => {
	const allowed = /^(uik-|is-|has-|svg-icon$|modal)/;
	assert.deepEqual([...classes(css.replace(/\/\*[\s\S]*?\*\//g, ""), /\.([a-z][\w-]*)/gi)].filter((c) => !allowed.test(c)), []);
});

test("every styled part is used by the code", () => {
	const unused = [...classes(css, /\.(uik-[\w-]+)/g)].filter((c) => !code.includes(c));
	// For plugins to put on their own elements inside a FieldList.
	assert.deepEqual(unused.sort(), ["uik-field-text", "uik-fields-foot"]);
});

test("colours come from Obsidian", () => {
	assert.deepEqual(css.match(/#[0-9a-f]{3,8}\b/gi) ?? [], []);
});
