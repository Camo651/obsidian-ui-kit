import { setIcon } from "obsidian";
import { isoDay, localeWeekStart, parseDay, sameDay } from "./dates";

export interface CalendarOptions {
	/** The selected day as "2026-12-30", or "" for none. */
	value: string;
	onPick: (day: string) => void;
	/** Which days get a dot. Leave out for none. */
	hasNote?: (day: string) => boolean;
	/** 0 for Sunday. Defaults to the language's own. */
	weekStart?: number;
}

/** Draw a month grid into `host`. Call the returned function with new options to redraw it. */
export function renderCalendar(host: HTMLElement, options: CalendarOptions): (next: CalendarOptions) => void {
	let opts = options;
	const base = parseDay(opts.value) ?? new Date();
	let view = new Date(base.getFullYear(), base.getMonth(), 1);

	const draw = () => {
		const today = new Date();
		const selected = parseDay(opts.value);
		const first = opts.weekStart ?? localeWeekStart();
		const show = (year: number, month: number) => {
			view = new Date(year, month, 1);
			draw();
		};
		const toToday = () => show(today.getFullYear(), today.getMonth());
		host.empty();
		host.addClass("uik-cal");

		const header = host.createDiv({ cls: "uik-pop-header" });
		const turn = (label: string, text: string, by: number) => {
			const btn = header.createEl("button", { cls: "uik-pop-nav", text, attr: { "aria-label": label } });
			btn.addEventListener("click", () => show(view.getFullYear(), view.getMonth() + by));
		};
		turn("Previous month", "\u2039", -1);
		const center = header.createDiv({ cls: "uik-pop-center" });
		const title = center.createDiv({
			cls: "uik-pop-title",
			text: view.toLocaleDateString(undefined, { month: "long", year: "numeric" }),
		});
		title.addEventListener("click", toToday);
		const jump = center.createEl("button", { cls: "uik-pop-today", attr: { "aria-label": "Jump to today" } });
		setIcon(jump.createSpan({ cls: "uik-icon" }), "calendar");
		jump.addEventListener("click", toToday);
		turn("Next month", "\u203a", 1);

		const names = host.createDiv({ cls: "uik-pop-weekdays" });
		for (let i = 0; i < 7; i++) {
			// 7 January 2024 was a Sunday.
			const d = new Date(2024, 0, 7 + ((first + i) % 7));
			names.createDiv({
				cls: "uik-pop-weekday",
				text: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
			});
		}

		const grid = host.createDiv({ cls: "uik-pop-grid" });
		const lead = (view.getDay() - first + 7) % 7;
		for (let i = 0; i < 42; i++) {
			const d = new Date(view.getFullYear(), view.getMonth(), 1 - lead + i);
			const day = isoDay(d);
			const cls = ["uik-pop-day"];
			if (d.getMonth() !== view.getMonth()) cls.push("is-outside");
			if (sameDay(d, today)) cls.push("is-today");
			if (selected && sameDay(d, selected)) cls.push("is-selected");
			if (opts.hasNote?.(day)) cls.push("has-note");
			const cell = grid.createDiv({
				cls,
				text: String(d.getDate()),
				attr: { "data-uik-release": "", "data-uik-date": day },
			});
			cell.addEventListener("click", () => opts.onPick(day));
		}
	};
	draw();
	return (next) => {
		opts = next;
		draw();
	};
}
