import moment from "moment";
import { ICONS } from "./icons.gen";
type O = Record<string, any>;
const H = HTMLElement.prototype as any, E = Element.prototype as any, N = Node.prototype as any, D = DocumentFragment.prototype as any;
function make(tag: string, o?: any, cb?: any) {
	const el = document.createElement(tag);
	if (typeof o === "string") o = { cls: o };
	if (o?.cls) el.className = Array.isArray(o.cls) ? o.cls.join(" ") : o.cls;
	if (o?.text != null) el.textContent = String(o.text);
	if (o?.type) el.setAttribute("type", o.type);
	if (o?.value != null) (el as any).value = o.value;
	if (o?.placeholder) el.setAttribute("placeholder", o.placeholder);
	for (const [k, v] of Object.entries(o?.attr ?? {})) if (v != null) el.setAttribute(k, String(v));
	cb?.(el);
	return el;
}
export function installDom() {
	if (H.createDiv) return;
	for (const P of [E, D]) {
		P.createEl = function (t: string, o?: any, cb?: any) { const e = make(t, o, cb); this.appendChild(e); return e; };
		P.createDiv = function (o?: any, cb?: any) { return this.createEl("div", o, cb); };
		P.createSpan = function (o?: any, cb?: any) { return this.createEl("span", o, cb); };
	}
	N.empty = function () { while (this.firstChild) this.removeChild(this.firstChild); };
	N.setText = function (t: string) { this.textContent = t; };
	E.addClass = function (...c: string[]) { this.classList.add(...c); };
	E.removeClass = function (...c: string[]) { this.classList.remove(...c); };
	E.hasClass = function (c: string) { return this.classList.contains(c); };
	E.toggleClass = function (c: string, on: boolean) { this.classList.toggle(c, on); };
	E.find = function (s: string) { return this.querySelector(s); }; E.findAll = function (s: string) { return Array.from(this.querySelectorAll(s)); }; E.setAttr = function (k: string, v: any) { this.setAttribute(k, String(v)); };
	N.insertAfter = function (n: Node, ref: Node) { return this.insertBefore(n, ref.nextSibling); };
	E.createSvg = function (t: string, o?: any) { const e = document.createElementNS("http://www.w3.org/2000/svg", t); if (o?.cls) e.setAttribute("class", o.cls); for (const [k, v] of Object.entries(o?.attr ?? {})) e.setAttribute(k, String(v)); this.appendChild(e); return e; };
	const focus = H.focus; H.focus = function () { if ((navigator as any).userActivation?.hasBeenActive) focus.call(this, { preventScroll: true }); };
	H.setCssProps = function (p: O) { for (const k in p) this.style.setProperty(k, p[k]); };
	H.setCssStyles = function (p: O) { Object.assign(this.style, p); };
	const w = window as any;
	w.createDiv = (o?: any) => make("div", o); w.createSpan = (o?: any) => make("span", o); w.createEl = make;
	w.moment = moment; w.activeDocument = document; w.activeWindow = window;
}
installDom();
export { moment };
export function setIcon(el: HTMLElement, name: string) { el.innerHTML = ICONS[name.replace(/^lucide-/, "")] ?? ""; }
export function getIconIds() { return Object.keys(ICONS).map((n) => "lucide-" + n); }
export const Platform = { isPhone: false, isMobile: false, isDesktop: true, isTablet: false, isMacOS: true, isDesktopApp: true };
export class Component {
	addChild(c: any) { c?.load?.(); return c; } load() {} unload() {} register() {} registerEvent() {} registerDomEvent() {} registerInterval() {} onload() {} onunload() {} removeChild() {}
}
export class TFile { path = ""; name = ""; basename = ""; extension = "md"; parent: any = { path: "Projects" }; stat = { ctime: 0, mtime: 0, size: 0 };
	static of(path: string) { const f = new TFile(); f.path = path; f.name = path.split("/").pop()!; f.basename = f.name.replace(/\.md$/, ""); return f; } }
export class TFolder {} export class TAbstractFile {}
export let modalHost: { el: HTMLElement } = { el: document.body };
export class Modal {
	containerEl = make("div", "modal-container mod-dim"); modalEl = make("div", "modal"); titleEl = make("div", "modal-title"); contentEl = make("div", "modal-content"); scope = new Scope();
	constructor(public app: any) { this.containerEl.append(this.modalEl); const h = make("div", "modal-header"); h.append(this.titleEl); this.modalEl.append(h, this.contentEl); }
	setTitle(t: string) { this.titleEl.textContent = t; return this; }
	open() { modalHost.el.appendChild(this.containerEl); this.onOpen(); }
	close() {} onOpen() {} onClose() {}
}
export class FuzzySuggestModal<T> extends Modal {
	inputEl = make("input", { cls: "prompt-input", type: "text" }) as HTMLInputElement; resultEl = make("div", "prompt-results");
	constructor(app: any) { super(app); this.modalEl.className = "prompt"; this.modalEl.replaceChildren(); const w = make("div", "prompt-input-container"); w.append(this.inputEl); this.modalEl.append(w, this.resultEl); this.inputEl.addEventListener("input", () => this.draw()); }
	setPlaceholder(p: string) { this.inputEl.placeholder = p; } getItems(): T[] { return []; } getItemText(_: T) { return ""; } onChooseItem(_: T) {}
	renderSuggestion(m: any, el: HTMLElement) { el.textContent = this.getItemText(m.item); }
	draw() { this.resultEl.empty(); const q = this.inputEl.value.toLowerCase(); this.getItems().filter((i) => this.getItemText(i).toLowerCase().includes(q)).forEach((item, n) => { const el = make("div", "suggestion-item" + (n === 0 ? " is-selected" : "")); this.resultEl.append(el); this.renderSuggestion({ item, match: { score: 0, matches: [] } }, el); }); }
	open() { modalHost.el.appendChild(this.containerEl); this.draw(); }
}
export class SuggestModal<T> extends FuzzySuggestModal<T> {}
export class Plugin extends Component { constructor(public app: any, public manifest: any) { super(); } tabs: any[] = [];
	addSettingTab(t: any) { this.tabs.push(t); } loadData() { return Promise.resolve((window as any).__data ?? null); } saveData() { return Promise.resolve(); }
	addCommand(c: any) { return c; } addRibbonIcon() { return make("div"); } registerView() {} registerMarkdownPostProcessor() {} registerMarkdownCodeBlockProcessor() {} registerEditorExtension() {} registerObsidianProtocolHandler() {} registerHoverLinkSource() {} registerEditorSuggest() {} addStatusBarItem() { return make("div"); } registerExtensions() {} }
export class PluginSettingTab { containerEl = make("div", "vertical-tab-content"); constructor(public app: any, public plugin: any) {} display() {} hide() {} }
export class ItemView extends Component { contentEl = make("div"); containerEl = make("div"); constructor(public leaf: any) { super(); } }
export class MarkdownView extends ItemView {} export class MarkdownRenderChild extends Component { constructor(public containerEl: HTMLElement) { super(); } }
export class Notice { constructor(public message: string) {} } export class Scope { register() {} unregister() {} } export class WorkspaceLeaf {} export class Menu {} export class EditorSuggest {}
class Btn { constructor(public buttonEl: HTMLElement) {} setButtonText(t: string) { this.buttonEl.textContent = t; return this; } setCta() { this.buttonEl.classList.add("mod-cta"); return this; } onClick(f: any) { this.buttonEl.addEventListener("click", f); return this; } }
class Extra { constructor(public extraSettingsEl: HTMLElement) {} setIcon(n: string) { setIcon(this.extraSettingsEl, n); return this; } setTooltip(t: string) { this.extraSettingsEl.setAttribute("aria-label", t); return this; } onClick(f: any) { this.extraSettingsEl.addEventListener("click", f); return this; } }
export class Setting {
	settingEl: HTMLElement; infoEl: HTMLElement; nameEl: HTMLElement; descEl: HTMLElement; controlEl: HTMLElement;
	constructor(parent: any) { this.settingEl = parent.createDiv("setting-item"); const e = this.settingEl as any; this.infoEl = e.createDiv("setting-item-info"); this.nameEl = (this.infoEl as any).createDiv("setting-item-name"); this.descEl = (this.infoEl as any).createDiv("setting-item-description"); this.controlEl = e.createDiv("setting-item-control"); }
	setName(t: string) { this.nameEl.textContent = t; return this; } setDesc(t: string) { this.descEl.textContent = t; return this; } setClass(c: string) { this.settingEl.classList.add(c); return this; } setHeading() { this.settingEl.classList.add("setting-item-heading"); return this; }
	addButton(f: any) { f(new Btn((this.controlEl as any).createEl("button"))); return this; } addExtraButton(f: any) { f(new Extra((this.controlEl as any).createDiv("clickable-icon extra-setting-button"))); return this; }
}
export class SearchComponent { inputEl: HTMLInputElement; constructor(p: any) { const c = p.createDiv("search-input-container"); this.inputEl = c.createEl("input", { attr: { type: "search" } }); } setPlaceholder(t: string) { this.inputEl.placeholder = t; return this; } onChange(f: any) { this.inputEl.addEventListener("input", () => f(this.inputEl.value)); return this; } }
export const MarkdownRenderer = { render(_a: any, md: string, el: HTMLElement) { el.innerHTML = "<p>" + md.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>") + "</p>"; return Promise.resolve(); } };
export function parseYaml() { return {}; } export function stringifyYaml() { return ""; } export function normalizePath(p: string) { return p; } export function debounce(f: any) { return f; } export function getLinkpath(s: string) { return s; }
import { StateField } from "@codemirror/state";
export const editorInfoField = StateField.define<any>({ create: () => null, update: (v) => v }); export const editorLivePreviewField = StateField.define<boolean>({ create: () => true, update: (v) => v });
export class Keymap { static isModEvent() { return false; } } export function requireApiVersion() { return true; } export const apiVersion = "1.11.4";
