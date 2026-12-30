import { type ReactNode, useState, Component as RC } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Modal, modalHost, Platform, Setting, Component, moment } from "obsidian";
import { Providers } from "ccb/react/Providers";
import { services, app, snap, proj, day, variants, file, parents, noop } from "./mocks";
import { Field } from "ccb/react/components/Field"; import { FocusPicker } from "ccb/react/components/FocusPicker";
import { EstimatePicker } from "ccb/react/components/EstimatePicker"; import { DatePicker, CalendarBody } from "ccb/react/components/DatePicker"; import { VariantMenu } from "ccb/react/components/VariantMenu"; import { CheckboxIcon } from "ccb/react/components/CheckboxIcon";
import * as LV from "ccb/react/components/ListView"; import * as TP from "ccb/react/components/TaskPanel"; import * as TL from "ccb/react/components/TaskLists"; import * as PP from "ccb/react/components/ProjectPage"; import * as PT from "ccb/react/components/ProjectTree"; import * as HM from "ccb/react/components/Home"; import * as WR from "ccb/react/components/WeeklyReview"; import * as NT from "ccb/react/components/NoteTimeline"; import { ProjectChip } from "ccb/react/components/ProjectChip";
import { ConfirmDialog as ConfirmModal, NameDialog as NameModal, Icon, Toggle, SettingRow as SettingItem, HoldMenu as DragMenu, CascadeMenu, FieldList, LabeledField as Prop, StatusPill, ProgressBar, ShowMore } from "obsidian-ui-kit"; import { projectTone } from "ccb/tasks/projectTone"; import { EmojiPickerModal } from "ccb/obsidian/emojiPicker"; import { NewTaskModal } from "ccb/obsidian/newTaskModal"; import { shortcutDays } from "ccb/react/components/TaskQuickEdit";
import { PullOverlay, layOutRow } from "oqa/src/PullOverlay"; import { EditModal } from "oqa/src/EditModal"; import { CommandModal } from "oqa/src/CommandModal"; import { QuickActionsSettingTab } from "oqa/src/SettingsTab"; import { describeCommand } from "oqa/src/commands";
import { TitleDecorator } from "dnc/src/titleDecorator"; import { CalendarPopover } from "dnc/src/calendar";
const comp = new (Component as any)();
const none = () => {};
type Cell = { label: string; w?: number | string; h?: number; el?: ReactNode; dom?: (host: HTMLElement) => void; pop?: (at: { x: number; y: number }, host: HTMLElement) => ReactNode | void; after?: (pop: HTMLElement, host: HTMLElement) => void; kind?: "phone" | "stage" | "side" };
class Guard extends RC<{ children: ReactNode }, { e?: any }> { state: any = {}; static getDerivedStateFromError(e: any) { return { e }; } render() { return this.state.e ? <pre data-kit-error="">{String(this.state.e)}</pre> : this.props.children; } }
const draw = (host: Element, el: ReactNode) => { const r = createRoot(host); flushSync(() => r.render(<Guard><Providers services={services}>{el}</Providers></Guard>)); };
function Live<T>({ init, children }: { init: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(init); return <>{children(v, set)}</>; }

const entries: any[] = [
	{ key: "status", label: "Status", icon: "square-check-big", hint: "Open", children: variants.map((v) => ({ key: v.id, label: v.name, active: v.character === "", iconNode: <CheckboxIcon char={v.character} variant={v} interactive={false} />, run: none })) },
	{ key: "sched", label: "Scheduled", icon: "calendar", hint: "Today", children: [...shortcutDays().map((d, i) => ({ key: d.label, label: d.label, icon: "calendar", active: i === 0, run: none })), { key: "pick", label: "Pick a date…", icon: "calendar-search", panel: () => <CalendarBody value={day(0)} onPick={none} /> }] },
	{ key: "proj", label: "Project", icon: "folder-kanban", hint: "Workshop", run: none }, "separator",
	{ key: "open", label: "Open note", icon: "file-text", run: none }, { key: "del", label: "Delete task", icon: "trash-2", danger: true, run: none },
];
const rows = (el: Element) => Array.from(el.querySelectorAll<HTMLElement>("[role=menuitem]"));
const hover = (el?: HTMLElement) => el && flushSync(() => { el.dispatchEvent(new MouseEvent("mousemove", { bubbles: true })); });
const settle = (f: () => void) => requestAnimationFrame(() => requestAnimationFrame(f));

type It = { id: string; name: string; status: string; hours: number; parent?: string };
const items: It[] = [{ id: "a", name: "Finish the stools", status: "In Progress", hours: 3 }, { id: "b", name: "Cut the legs", status: "Done", hours: 1, parent: "a" }, { id: "c", name: "Oil finish", status: "Open", hours: 2, parent: "a" }, { id: "d", name: "Sharpen the planer knives", status: "Open", hours: 1 }];
const fields: any[] = [{ key: "status", label: "Status", icon: "circle", type: "text", get: (i: It) => i.status, options: () => ["Open", "In Progress", "Done"] }, { key: "name", label: "Name", icon: "type", type: "text", get: (i: It) => i.name }, { key: "hours", label: "Estimate", icon: "timer", type: "number", get: (i: It) => i.hours }];
const Q = { filters: [], sort: [], group: null, search: "", limit: null };
const List = ({ q, compact, toolbar = true, none: empty }: any) => <Live init={{ ...Q, ...q }}>{(v: any, set: any) => <LV.ListView<It> items={empty ? [] : items} fields={fields} query={v} onQueryChange={set} toolbar={toolbar} compact={compact} searchText={(i) => i.name} rowKey={(i) => i.id} noun={["task", "tasks"]} empty="Nothing here." parentOf={(i) => items.find((x) => x.id === i.parent) ?? null} renderRow={(i, _d, dim) => <div className="ccb-list-task" style={{ opacity: dim ? 0.5 : 1 }}><TP.StatusIcon char={i.status === "Done" ? "x" : i.status === "Open" ? "" : "/"} onPick={none} /><span className="ccb-list-task-title">{i.name}</span></div>} />}</Live>;
parents.sub = { title: "Finish the stools", file: file("Tasks/stools.md") };
const T = (id: string, title: string, char: string, fm = {}, ex = {}, extra = {}) => <TL.TaskListRow snap={snap(id, title, char, fm, ex) as any} showProject {...extra} />;
const comment = (o: any) => ({ id: "c", at: Date.now() - 86400000, by: "user", text: "Rock maple tears out on this pass. Try **1/64** next time.", resolvedAt: null, ...o });
const ul = (n: ReactNode) => <div className="ccb-history is-open"><div className="ccb-history-body"><ul className="ccb-history-list">{n}</ul></div></div>;
const ev = (o: any, day: string, linked = false) => <NT.EventRow row={{ kind: "event", key: "k" + day, at: Date.now(), by: "user", item: { text: "Status set to", value: "Done", ...o.item }, ...o } as any} day={day} linked={linked} />;
const state = (tab: string) => { const s = new PP.ProjectPageState(); s.tab = tab as any; return s; };
const TabsLive = ({ tab, sub }: any) => { const [s] = useState(() => state(tab)); const [, r] = useState(0); useState(() => s.subscribe(() => r((n) => n + 1))); return <PP.ProjectTabs state={s} taskCount={12} subprojectCount={sub} />; };
const quick: any = { app, settings: { pullDown: [{ id: "search" }, { id: "daily", primary: true }, { id: "task" }, { id: "gone" }], newMenu: [] }, saveSettings: async () => {} };
const quickRow = (host: HTMLElement, group: number, i: number) => { const defs: any[] = (new QuickActionsSettingTab(quick) as any).getSettingDefinitions(); const d = defs[group].items[i]; const s = new (Setting as any)(host); if (d.name) s.setName(d.name); if (d.desc) s.setDesc(d.desc); d.render(s); };
const pull = (host: HTMLElement, g: any, unavailable = false) => { const ids = ["search", "daily", "task", unavailable ? "graph" : "study"]; const w = host.clientWidth, L = 1, R = 2; const row = layOutRow(w, L, R); const m = new Map(ids.map((id, i) => [i - L, describeCommand(app, { id })] as const)); const o = new PullOverlay(m as any, L, R, row, { top: 0, left: 0, width: w }, { position: g.index ?? 0, index: 0, ...g } as any); host.appendChild((o as any).rootEl); (o as any).fan = Math.min(1, Math.max(0, (g.progress - 0.3) / 0.7)); (o as any).position = g.index ?? 0; (o as any).draw(); };
const titleBar = (host: HTMLElement, d: any, s: any = {}) => { const bar = (host as any).createDiv("dnc-title-bar"); (new TitleDecorator({ app, settings: { showArrows: true, showRichTitle: true, showTodayChip: true, displayFormat: "dddd, MMMM Do", weekStart: "locale", ...s } } as any) as any).renderBar(bar, { openFile: async () => {} }, d, d.format("YYYY-MM-DD")); };
const modal = (m: () => any, tweak?: (m: any) => void) => (host: HTMLElement) => { const was = modalHost.el; modalHost.el = host; const x = m(); x.open(); modalHost.el = was; settle(() => tweak?.(x)); };
const Btn = ({ c, d, children }: any) => <button className={c} disabled={d}>{children}</button>;
const chipX = (t: string) => <span className="ccb-list-chip">{t}<span className="ccb-list-chip-x" aria-label={`Remove ${t}`}><Icon name="x" /></span></span>;
const status = (s: string) => <StatusPill tone={projectTone(s)} className="ccb-tree-status">{s[0].toUpperCase() + s.slice(1)}</StatusPill>;
const click = (h: HTMLElement, s: string) => h.querySelector<HTMLElement>(s)?.click();
const chipOpen = (el: ReactNode) => (at: any, host: HTMLElement) => { draw(host, el); flushSync(() => click(host, ".ccb-chip")); };

export const CASES: Record<string, Cell[]> = {
	Icon: ["calendar", "timer", "flag", "folder-kanban", "corner-left-up", "sparkles"].map((n) => ({ label: n, w: 120, el: <Icon name={n} /> })),
	Button: [
		{ label: "Primary (mod-cta)", el: <Btn c="mod-cta">Create task</Btn> }, { label: "Primary, busy", el: <Btn c="mod-cta" d>Create task</Btn> }, { label: "Default", el: <Btn>Cancel</Btn> }, { label: "Destructive", el: <Btn c="mod-warning">Delete</Btn> },
		{ label: "Toolbar", el: <button className="ccb-list-btn"><Icon name="sliders-horizontal" />Filter<Icon name="chevron-down" className="ccb-list-btn-chevron" /></button> }, { label: "Toolbar, open, with count", el: <button className="ccb-list-btn is-active"><Icon name="sliders-horizontal" />Filter<span className="ccb-list-badge">2</span><Icon name="chevron-down" className="ccb-list-btn-chevron is-open" /></button> },
		{ label: "Add row", el: <div className="ccb-list-add-filter"><Icon name="plus" />Add filter</div> }, { label: "Text link", el: <span className="ccb-task-add">Add a parent project</span> },
	],
	IconButton: [
		{ label: "Default", el: <span className="clickable-icon" aria-label="Edit"><Icon name="pencil" /></span> }, { label: "Row action", el: <span className="clickable-icon ccb-home-act" aria-label="Edit"><Icon name="pencil" /></span> }, { label: "Accept", el: <span className="clickable-icon ccb-home-act is-accept" aria-label="Accept"><Icon name="check" /></span> }, { label: "Discard", el: <span className="clickable-icon ccb-home-act is-discard" aria-label="Discard"><Icon name="x" /></span> },
		{ label: "Sort direction", el: <span className="clickable-icon ccb-list-dir" aria-label="Ascending"><Icon name="arrow-up-narrow-wide" /></span> }, { label: "Page icon, set", el: <button className="ccb-project-icon-btn" aria-label="Change icon">🪚</button> }, { label: "Page icon, empty", el: <button className="ccb-project-icon-btn is-empty" aria-label="Add an icon"><Icon name="smile-plus" /></button> },
	],
	Toggle: [true, false].map((b) => ({ label: b ? "On" : "Off", w: 120, el: <Live init={b}>{(v, set) => <Toggle checked={v} onChange={set} />}</Live> })),
	SegmentedPicker: ["full", "partial", "background"].map((l) => ({ label: `${l[0].toUpperCase() + l.slice(1)} selected`, w: 290, el: <Live init={l as any}>{(v, set) => <FocusPicker value={v} onChange={set} />}</Live> })),
	StatusIcon: [...variants.map((v) => ({ label: v.name, w: 100, el: <Live init={v.character}>{(c, set) => <TP.StatusIcon char={c} onPick={set} />}</Live> })), { label: "Large", w: 100, el: <TP.StatusIcon char="/" onPick={none} large /> }, { label: "Planned (locked)", w: 130, el: <span className="ccb-status-icon is-planned"><CheckboxIcon char="" variant={variants[0]} interactive={false} /></span> }],
	Chip: [
		{ label: "Value", el: <DatePicker value={day(0)} placeholder="Scheduled" onChange={none} /> }, { label: "Empty", el: <DatePicker value="" placeholder="No deadline" onChange={none} /> }, { label: "Warning", el: <DatePicker value={day(-3)} placeholder="" tone="warn" onChange={none} /> },
		{ label: "Removable", el: <span className="ccb-list-multi">{chipX("Open")}{chipX("In Progress")}</span> }, { label: "Project link", el: <ProjectChip file={proj("Workshop")} /> }, { label: "Project link, no icon", el: <ProjectChip file={proj("Garden plan")} /> },
		{ label: "Form chip, empty", el: <span className="ccb-new-task"><span className="ccb-new-task-chip is-clickable"><Icon name="folder-kanban" /><span className="ccb-task-muted">Project</span></span></span> }, { label: "Form chip, set", el: <span className="ccb-new-task"><span className="ccb-new-task-chip is-clickable"><Icon name="corner-left-up" /><span className="ccb-new-task-chip-text">Finish the stools</span><span className="ccb-new-task-clear" aria-label="Clear"><Icon name="x" /></span></span></span> },
	],
	StatusPill: ["idea", "planned", "active", "paused", "done", "dropped"].map((s) => ({ label: s, w: 130, el: status(s) })),
	ProgressBar: [["Empty", "Garden beds"], ["Partway", "Learning piano"], ["Done", "Garden plan"]].map(([l], i) => ({ label: l, w: 220, el: <span className="ccb-tree-progress"><ProgressBar value={[0, 58, 100][i]} /><span className="ccb-task-muted">{["No tasks", "7/12", "9/9"][i]}</span></span> })),
	Tabs: [{ label: "First tab active", w: 420, el: <TabsLive tab="overview" sub={3} /> }, { label: "Middle tab active", w: 420, el: <TabsLive tab="tasks" sub={3} /> }, { label: "Two tabs", w: 420, el: <TabsLive tab="tasks" /> }],
	LabeledField: [
		{ label: "With a chip", w: 340, el: <FieldList><Prop label="Complete by" icon="flag"><DatePicker value={day(5)} placeholder="" onChange={none} /></Prop></FieldList> }, { label: "Empty value", w: 340, el: <FieldList><Prop label="Estimate" icon="timer"><EstimatePicker value={null} placeholder="No estimate" onChange={none} /></Prop></FieldList> },
		{ label: "With a segmented picker", w: 420, el: <FieldList><Prop label="Focus" icon="circle-dashed"><FocusPicker value="partial" onChange={none} /></Prop></FieldList> }, { label: "With a link and an action", w: 420, el: <FieldList><Prop label="Part of" icon="folder-tree"><span className="ccb-task-inline"><ProjectChip file={proj("Garden beds")} /><span className="ccb-task-add">Change</span></span></Prop></FieldList> },
	],
	SettingRow: [
		{ label: "Name, description, toggle", w: 460, el: <SettingItem name="Bounce animation" desc="Play a short bounce when a status changes."><Toggle checked onChange={none} /></SettingItem> }, { label: "Name and dropdown", w: 460, el: <SettingItem name="Timeline order"><select className="dropdown"><option>Oldest first</option></select></SettingItem> },
		{ label: "Compact grid field", w: 460, el: <Field label="Name"><input type="text" defaultValue="In Progress" /></Field> }, { label: "Starred row (Quick Actions)", w: 460, dom: (h) => quickRow(h, 1, 1) }, { label: "Plain row (Quick Actions)", w: 460, dom: (h) => quickRow(h, 1, 0) }, { label: "Missing command", w: 460, dom: (h) => quickRow(h, 1, 3) },
	],
	TextFields: [
		{ label: "Title, reading (click to edit)", w: 340, el: <TP.TitleField value="Flatten the `rock maple` slab" path="" component={comp} onCommit={none} /> }, { label: "Title, editing", w: 340, el: <TP.TitleField value="Flatten the rock maple slab" path="" component={comp} onCommit={none} />, after: (h) => flushSync(() => click(h, ".ccb-task-title-view")) },
		{ label: "Growing note, empty", w: 340, el: <TP.ReasonField value="" placeholder="Why this date?" onCommit={none} /> }, { label: "Growing note, filled", w: 340, el: <TP.ReasonField value="The planer knives arrive Thursday, and the slab has to rest a day after flattening." placeholder="" onCommit={none} /> },
		{ label: "Search", w: 260, el: <div className="ccb-list-toolbar"><div className="ccb-list-toolbar-row"><div className="ccb-list-search"><Icon name="search" /><input type="search" placeholder="Search tasks" /></div></div></div> },
	],
	HoldMenu: [
		{ label: "Top level", w: 240, h: 230, pop: (a) => <DragMenu {...a} entries={entries} dragMode={false} onClose={none} /> }, { label: "Row under the finger", w: 240, h: 230, pop: (a) => <DragMenu {...a} entries={entries} dragMode={false} onClose={none} />, after: (p) => hover(rows(p)[1]) },
		{ label: "Drilled into a submenu", w: 240, h: 300, pop: (a) => <DragMenu {...a} entries={entries} dragMode={false} onClose={none} />, after: (p) => flushSync(() => rows(p)[0]?.click()) }, { label: "Panel inside the menu", w: 300, h: 380, pop: (a) => <DragMenu {...a} entries={entries[1].children.slice(3)} dragMode={false} onClose={none} />, after: (p) => flushSync(() => rows(p)[0]?.click()) },
	],
	CascadeMenu: [{ label: "Top level", w: 240, h: 230, pop: (a) => <CascadeMenu {...a} entries={entries} dragMode={false} onClose={none} /> }, { label: "Submenu open beside it", w: 480, h: 300, pop: (a) => <CascadeMenu {...a} entries={entries} dragMode={false} onClose={none} />, after: (p) => { hover(rows(p)[0]); flushSync(() => rows(p)[0]?.click()); } }],
	StatusMenu: [["In Progress is current", "/"], ["Empty is current", ""]].map(([label, c]) => ({ label, w: 260, h: 300, pop: (a: any) => <VariantMenu clientX={a.x} clientY={a.y} currentChar={c} onSelect={none} onClose={none} /> })),
	Calendar: [
		{ label: "Nothing selected", w: 290, el: <div className="ccb-pop"><CalendarBody value="" onPick={none} /></div> }, { label: "Day selected", w: 290, el: <Live init={day(-4)}>{(v, set) => <div className="ccb-pop"><CalendarBody value={v} onPick={set} /></div>}</Live> },
		{ label: "Calendar plugin's own copy (today)", w: 290, h: 310, dom: (h) => { const p: any = new CalendarPopover(app, { weekStart: "locale" } as any, {} as any, h, moment().subtract(4, "days") as any); p.open(); p.cleanups.splice(0).forEach((f: any) => f()); p.rootEl.style.cssText = ""; h.appendChild(p.rootEl); } },
	],
	DatePicker: [{ label: "Open, no date", w: 290, h: 360, pop: chipOpen(<DatePicker value="" placeholder="Scheduled" onChange={none} />) }, { label: "Open, date set (can clear)", w: 290, h: 400, pop: chipOpen(<DatePicker value={day(2)} placeholder="" onChange={none} />) }],
	PresetPicker: [{ label: "Open, empty", w: 280, h: 210, pop: chipOpen(<EstimatePicker value={null} placeholder="Estimate" onChange={none} />) }, { label: "Open, preset chosen", w: 280, h: 210, pop: chipOpen(<EstimatePicker value={1} placeholder="" onChange={none} />) }],
	ListToolbar: [{ label: "Closed", w: 560, el: <List toolbar q={{}} compact /> }, { label: "Filters open", w: 560, el: <List q={{ filters: [{ field: "status", op: "is any of", value: "Open, In Progress" }], sort: [{ field: "hours", desc: true }] }} compact />, after: (h) => flushSync(() => click(h, ".ccb-list-btn")) }, { label: "Nothing matches", w: 560, el: <List q={{ search: "bandsaw" }} compact /> }],
	GroupedList: [{ label: "Grouped, one closed", w: 380, el: <List toolbar={false} q={{ group: "status" }} />, after: (h) => flushSync(() => h.querySelectorAll<HTMLElement>(".ccb-list-group-head")[2]?.click()) }, { label: "Hierarchy", w: 380, el: <List toolbar={false} q={{ group: "hierarchy" }} /> }, { label: "Empty", w: 380, el: <List toolbar={false} none /> }],
	TaskRow: [
		{ label: "Plain", w: 400, el: T("a", "Finish the stools", "") }, { label: "Everything on it", w: 640, el: T("b", "Flatten the slab", "/", { project: "Workshop", scheduled: day(1), estimate: 2, completeBy: day(6) }) }, { label: "Overdue", w: 400, el: T("c", "Order planer knives", "", { completeBy: day(-2) }) }, { label: "Subtask", w: 400, el: T("sub", "Cut the legs", "") }, { label: "Closed", w: 400, el: T("d", "Pick up the maple", "x") }, { label: "Planned, still locked", w: 400, el: T("e", "Sharpen chisels", "", {}, { instance: { planned: true } }) },
	],
	SectionHeader: [{ label: "Icon, title, count", w: 360, el: <HM.Section title="Next up" icon="list-checks" count={4}>{T("a", "Finish the stools", "")}</HM.Section> }, { label: "With a link on the right", w: 360, el: <HM.Section title="Suggested" icon="sparkles" count={2} extra={<span className="ccb-task-add">See all</span>}>{T("a", "Order blades", "")}</HM.Section> }, { label: "Collapsible, with a hint", w: 360, el: <WR.Block title="Stale" icon="hourglass" hint="Untouched for 30 days" count={1}>{T("a", "Build a jig", "")}</WR.Block> }, { label: "Small panel heading", w: 360, el: <TP.SectionHead title="Subtasks"><span className="ccb-task-add">Add</span></TP.SectionHead> }],
	ShowMore: [{ label: "More to show", w: 340, el: <ShowMore items={["One", "Two", "Three", "Four", "Five"]} limit={2} empty="" render={(x: string) => <div key={x} className="ccb-list-task"><span className="ccb-list-task-title">{x}</span></div>} /> }, { label: "Nothing at all", w: 340, el: <ShowMore items={[]} limit={2} empty="Nothing due. Enjoy it." render={none as any} /> }],
	TreeRow: [["Active, with a deadline", "Workshop"], ["Late tasks", "Learning piano"], ["No tasks yet", "Garden beds"], ["Done, no icon", "Garden plan"]].map(([label, n]) => ({ label, w: 640, el: <div className="ccb-tree-row"><PT.ProjectRowBody file={proj(n)} open={none} /></div> })),
	SidePanel: [
		{ label: "A task open", w: 340, kind: "side", el: <TP.TaskView component={comp} snap={snap("panel", "Finish the stools", "/", { project: "Workshop", scheduled: day(0), completeBy: day(4), completeByReason: "Guests on Saturday", estimate: 3, focus: "full" }) as any} /> }, { label: "A bare task", w: 340, kind: "side", el: <TP.TaskView component={comp} snap={snap("bare", "Buy sandpaper", "") as any} /> },
		{ label: "Nothing selected", w: 340, kind: "side", el: <div className="ccb-task-panel ccb-task-placeholder">Click a task's text to see its details here.</div> },
	],
	PageTitle: [{ label: "With an icon", w: 340, el: <PP.PageTitle file={proj("Workshop")} /> }, { label: "No icon yet", w: 340, el: <PP.PageTitle file={proj("Garden plan")} /> }, { label: "Editing", w: 340, el: <PP.PageTitle file={proj("Workshop")} />, after: (h) => flushSync(() => click(h, ".ccb-project-title")) }],
	DayTitleBar: [{ label: "Today", w: 640, dom: (h) => titleBar(h, moment()) }, { label: "Another day", w: 640, dom: (h) => titleBar(h, moment().subtract(3, "days")) }, { label: "No arrows, file name", w: 640, dom: (h) => titleBar(h, moment().subtract(3, "days"), { showArrows: false, showRichTitle: false }) }],
	Comment: [{ label: "Open", w: 360, kind: "side", el: ul(<NT.CommentCard comment={comment({})} file={file("Tasks/a.md")} now={Date.now()} component={comp} />) }, { label: "From an agent", w: 360, kind: "side", el: ul(<NT.CommentCard comment={comment({ by: "agent", text: "Planer moved to Thursday." })} file={file("Tasks/a.md")} now={Date.now()} component={comp} />) }, { label: "Resolved", w: 360, kind: "side", el: ul(<NT.CommentCard comment={comment({ resolvedAt: 1 })} file={file("Tasks/a.md")} now={Date.now()} component={comp} />) }, { label: "New comment, empty", w: 360, kind: "side", el: <div className="ccb-history is-open"><NT.CommentBox file={file("Tasks/a.md")} slot="a" /></div> }, { label: "New comment, typed", w: 360, kind: "side", el: <div className="ccb-history is-open"><NT.CommentBox file={file("Tasks/draft.md")} slot="b" /></div> }],
	EventFeed: [{ label: "Linked events", w: 420, el: ul(<>{ev({ item: { text: "Created", value: null } }, "Dec 21", true)}{ev({ item: { text: "Scheduled for", value: "Dec 27", reason: "knives arrive then" } }, "Dec 24", true)}{ev({ by: "agent" }, "Dec 28")}</>) }],
	Dialog: [
		{ label: "Confirm something destructive", w: 460, h: 230, kind: "stage", dom: modal(() => new ConfirmModal(app, "Delete this task?", "The note goes to the trash. You can restore it from there.", "Delete", none)) }, { label: "Ask for a name", w: 460, h: 230, kind: "stage", dom: modal(() => new NameModal(app, "New project", "Project name", none)) },
	],
	Drawer: [{ label: "On a phone", w: 360, h: 560, kind: "phone", dom: (h) => { (Platform as any).isPhone = true; modal(() => new NewTaskModal(app, services, { project: proj("Workshop"), scheduled: day(0) } as any, "New task"), (m) => m.containerEl.style.setProperty("--ccb-drawer-space", "500px"))(h); (Platform as any).isPhone = false; } }, { label: "The same form on a desktop", w: 620, h: 560, kind: "stage", dom: (h) => { const w = window.innerWidth; Object.defineProperty(window, "innerWidth", { value: 1200, configurable: true }); modal(() => new NewTaskModal(app, services, {} as any, "New task"))(h); Object.defineProperty(window, "innerWidth", { value: w, configurable: true, writable: true }); } }],
	EmojiPicker: [{ label: "Browsing, one chosen", w: 440, h: 460, kind: "stage", dom: modal(() => new EmojiPickerModal(app, "😀", none)) }, { label: "Searching", w: 440, h: 460, kind: "stage", dom: modal(() => new EmojiPickerModal(app, "", none), (m) => { const i = m.contentEl.querySelector("input"); i.value = "tree"; i.dispatchEvent(new Event("input")); }) }],
	IconPicker: [{ label: "Browsing, one chosen", w: 440, h: 560, kind: "stage", dom: modal(() => new EditModal(app, "Edit command", { id: "daily", icon: "lucide-star" }, none)) }, { label: "Searching", w: 440, h: 560, kind: "stage", dom: modal(() => new EditModal(app, "Add command", { id: "study" }, none), (m) => { const i = m.contentEl.querySelector("input"); i.value = "calendar"; i.dispatchEvent(new Event("input")); }) }],
	SearchPicker: [{ label: "Pick a command", w: 460, h: 360, kind: "stage", dom: modal(() => new CommandModal(app, none)) }],
	PullMenu: [{ label: "Halfway down", w: 340, h: 120, kind: "phone", dom: (h) => pull(h, { armed: false, progress: 0.75 }) }, { label: "Ready, primary", w: 340, h: 120, kind: "phone", dom: (h) => pull(h, { armed: true, progress: 1, index: 0 }) }, { label: "Slid to a side command", w: 340, h: 120, kind: "phone", dom: (h) => pull(h, { armed: true, progress: 1, index: 1 }) }, { label: "One can't run here", w: 340, h: 120, kind: "phone", dom: (h) => pull(h, { armed: true, progress: 1, index: 0 }, true) }],
};
export function demo(name: string, root: HTMLElement) {
	const theme = () => { const dark = document.documentElement.dataset.theme === "dark"; document.body.classList.add("kit"); document.body.classList.toggle("theme-dark", dark); document.body.classList.toggle("theme-light", !dark); };
	theme(); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
	root.className = "kit-grid"; const jobs: (() => void)[] = [];
	for (const c of CASES[name]) {
		const box = document.createElement("div"); box.className = "kit-cell"; if (c.w) box.style.width = typeof c.w === "number" ? c.w + "px" : c.w;
		const l = document.createElement("div"); l.className = "kit-label"; l.textContent = c.label; const h = document.createElement("div"); h.className = "kit-host" + (c.kind ? " is-" + c.kind : "") + (c.kind === "side" ? " workspace-drawer" : ""); if (c.h) h.style.height = c.h + "px"; box.append(l, h); root.append(box);
		jobs.push(() => {
			if (c.pop) { const r = h.getBoundingClientRect(); const before = document.body.lastElementChild; const el = c.pop({ x: r.left + scrollX, y: r.top + scrollY }, h); if (el) { const m = document.createElement("span"); h.append(m); draw(m, el as ReactNode); } const p = document.body.lastElementChild as HTMLElement; if (p !== before && c.after) settle(() => c.after!(p, h)); }
			else { if (c.dom) c.dom(h); else draw(h, c.el); if (c.after) c.after(h, h); }
		});
	}
	jobs.forEach((j) => { try { j(); } catch (e) { const p = document.createElement("pre"); p.dataset.kitError = ""; p.textContent = String(e); root.append(p); } });
}
export { Icon, Toggle, SettingItem, Field, FocusPicker, DatePicker, EstimatePicker, DragMenu, CascadeMenu };
