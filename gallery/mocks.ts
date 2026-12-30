import { TFile } from "obsidian";
import { DEFAULT_SETTINGS } from "ccb/types";
import { hasNote } from "./daily-notes-stub";
export const noop: any = new Proxy(function () { return noop; }, { get(_t, k) { if (k === Symbol.toPrimitive) return () => ""; if (k === Symbol.iterator) return function* () {}; if (k === "then") return undefined; if (k === "length") return 0; return noop; }, apply() { return noop; } });
const loose = (o: any) => new Proxy(o, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : noop) });
export const file = (path: string) => (TFile as any).of(path);
export const day = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const variants = DEFAULT_SETTINGS.variants;
const map = new Map(variants.map((v) => [v.character, v]));
const settings = { ...DEFAULT_SETTINGS, enableBounceAnimation: false };
export const projects: Record<string, any> = { "Workshop": { icon: "🪚", status: "active", closed: 7, total: 12, next: day(4) }, "Garden beds": { icon: "🌾", status: "idea", closed: 0, total: 0 }, "Learning piano": { icon: "🎹", status: "active", closed: 12, total: 40, overdue: 2, inProgress: 3 }, "Garden plan": { icon: "", status: "done", closed: 9, total: 9 } };
const P = (f: any) => projects[f.basename] ?? projects.Workshop;
export const proj = (n: string) => file(`Projects/${n}.md`);
export const snap = (id: string, title: string, char: string, fm: any = {}, extra: any = {}) => ({ id, file: file(`Tasks/${id}.md`), frontmatter: { title, status: char, ...fm }, char, ...extra });
export const parents: Record<string, any> = {};
const tasks = loose({
	subscribe: () => () => {}, variants: () => variants, dailyNotePath: (d: string) => d, projectIcon: (f: any) => P(f).icon, charOfTask: (s: any) => s.char, charOf: (fm: any) => fm.status, resolveProject: (n: any) => (n ? proj(n) : null), parentTaskOf: (id: string) => parents[id] ?? null, projectFields: (f: any) => ({ status: P(f).status }),
	projectStats: (f: any) => ({ closed: P(f).closed, total: P(f).total, projects: 0, inProgress: P(f).inProgress ?? 0, overdue: P(f).overdue ?? 0, nextDeadline: P(f).next ?? null }), isTaskFile: () => true, blockersOf: () => [], blocking: () => [], ancestorsOf: () => [], subtasksOf: (f: any) => (f.basename === "panel" ? [snap("legs", "Cut the legs", "x"), snap("oil", "Oil finish", "")] : []), taskRef: (f: any) => ({ id: f.basename, file: f, char: f.basename === "legs" ? "x" : "", title: f.basename === "legs" ? "Cut the legs" : "Oil finish" }), readFileBody: async (f: any) => (f.basename === "panel" ? "Rest the slab a day after flattening." : ""), recurrence: loose({}), titleForId: (id: string) => id,
	history: { drafts: new Map([["Tasks/draft.md", "Check the fence moved before the next cut"]]), draftFocus: null, expanded: new Set(), setResolved: async () => true, addComment: async () => true },
});
export const commands: Record<string, any> = Object.fromEntries([["daily", "Daily notes: Open today's note", "calendar"], ["task", "Custom Checkboxes: New task", "square-check-big"], ["search", "Global search: Search in all files", "search"], ["home", "Custom Checkboxes: Open homepage", "house"], ["study", "Knowledge tree: Study now", "book-open"], ["graph", "Graph view: Open graph view", "git-fork"]].map(([id, name, i]) => [id, { id, name, icon: "lucide-" + i, ...(id === "graph" ? { checkCallback: () => false } : {}) }]));
export const app: any = loose({
	vault: loose({ cachedRead: () => new Promise(() => {}), getAbstractFileByPath: (p: string) => (hasNote(p) ? {} : null), on: () => ({}), offref() {} }), metadataCache: loose({ on: () => ({}), offref() {} }), embedRegistry: undefined, plugins: { getPlugin: () => null }, commands: { commands, findCommand: (id: string) => commands[id], executeCommandById() {} }, keymap: loose({}), scope: {}, workspace: loose({}),
});
export const services: any = { app, settings: { subscribe: () => () => {}, getState: () => settings, getVariantMap: () => map }, checkbox: noop, menu: loose({ open() {} }), tasks, taskPanel: loose({ show() {}, getCurrent: () => null }), calendar: noop };
