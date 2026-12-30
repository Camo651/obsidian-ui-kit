// Bundles every component demo, from the kit and the plugins' real source, into out/<tag>.js and .css.
// Usage: node build.mjs [tag]. Point TASKS, QUICK and CALENDAR at the plugin clones if they are not beside this repo.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { uiKit } from "../build.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const beside = (name) => path.resolve(here, "../..", name);
const TASKS = process.env.TASKS ?? beside("obsidian-custom-checkboxes");
const QUICK = process.env.QUICK ?? beside("obsidian-pull-down-picker");
const CALENDAR = process.env.CALENDAR ?? beside("obsidian-daily-note-title-calendar");
const tag = process.argv[2] ?? "gallery";
const out = path.join(here, "out");
fs.mkdirSync(out, { recursive: true });

const esbuild = createRequire(path.join(TASKS, "package.json"))("esbuild");
const roots = { ccb: path.join(TASKS, "src"), oqa: QUICK, dnc: CALENDAR };
// Parts that are private to their file, shown in the gallery all the same.
const hidden = {
	"TaskPanel.tsx": ["TaskView"],
	"WeeklyReview.tsx": ["Block"],
	"NoteTimeline.tsx": ["CommentCard", "CommentBox", "EventRow"],
	"ProjectPage.tsx": ["PageTitle"],
};
const find = (p) => {
	const hit = ["", ".ts", ".tsx", "/index.ts"].map((e) => p + e).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
	if (!hit) throw new Error(`Not found: ${p}`);
	return hit;
};

const js = path.join(out, `${tag}.js`);
await esbuild.build({
	entryPoints: [path.join(here, "gallery.tsx")],
	bundle: true,
	minify: true,
	format: "iife",
	globalName: "ObsidianUiKit",
	outfile: js,
	jsx: "automatic",
	target: "es2020",
	charset: "utf8",
	legalComments: "none",
	logLevel: "warning",
	define: { "process.env.NODE_ENV": '"production"' },
	nodePaths: [path.join(TASKS, "node_modules"), path.join(here, "node_modules")],
	plugins: [
		uiKit({ prefix: "ccb", styles: path.join(TASKS, "src/styles.css"), outStyles: path.join(out, "tasks.css") }),
		{
			name: "gallery",
			setup(build) {
				// One React for everything, and this checkout of the kit in place of the installed one.
				build.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, (a) =>
					a.pluginData === "done"
						? undefined
						: build.resolve(a.path, { kind: a.kind, resolveDir: TASKS, pluginData: "done" }),
				);
				build.onResolve({ filter: /^obsidian-ui-kit(\/dom)?$/ }, (a) => ({
					path: path.resolve(here, a.path.endsWith("/dom") ? "../src/dom.ts" : "../src/index.ts"),
				}));
				build.onResolve({ filter: /^obsidian$/ }, () => ({ path: path.join(here, "obsidian-stub.ts") }));
				build.onResolve({ filter: /^obsidian-daily-notes-interface$/ }, () => ({ path: path.join(here, "daily-notes-stub.ts") }));
				build.onResolve({ filter: /^(ccb|oqa|dnc)\// }, (a) => {
					const [root, ...rest] = a.path.split("/");
					return { path: find(path.join(roots[root], ...rest)) };
				});
				build.onLoad({ filter: /components[\\/]\w+\.tsx$/ }, (a) => {
					const names = hidden[path.basename(a.path)];
					if (!names) return undefined;
					const contents = `${fs.readFileSync(a.path, "utf8")}\nexport { ${names.join(", ")} };\n`;
					return { contents, loader: "tsx", resolveDir: path.dirname(a.path) };
				});
			},
		},
	],
});

const demos = fs.readFileSync(path.join(here, "gallery.tsx"), "utf8").split("CASES")[1].split("export function demo")[0];
const names = [...demos.matchAll(/^\t([A-Z]\w+): \[/gm)].map((m) => m[1]);
const header = { format: 4, namespace: "ObsidianUiKit", components: names.map((name) => ({ name })) };
const body = fs
	.readFileSync(js, "utf8")
	.replace(/<\/script/gi, "<\\/script")
	.replace(/<!--/g, "\\x3C!--")
	.replace(/^"use strict";/, "")
	.replace(/^var ObsidianUiKit=/, "window.ObsidianUiKit=");
fs.writeFileSync(js, `/* @ds-bundle: ${JSON.stringify(header)} */\n${body}`);
fs.writeFileSync(path.join(out, "names.json"), JSON.stringify(names));

// The calendar plugin gets its own prefix in real life. Here it borrows the task plugin's copy of the kit.
fs.copyFileSync(path.join(CALENDAR, "src/styles.css"), path.join(out, "calendar.css"));
const sheets = [path.join(here, "base.css"), path.join(out, "tasks.css"), path.join(out, "calendar.css"), path.join(QUICK, "styles.css"), path.join(here, "frame.css")];
fs.writeFileSync(path.join(out, `${tag}.css`), sheets.map((f) => fs.readFileSync(f, "utf8")).join("\n"));
console.log(`${names.length} components in out/${tag}.js`);
