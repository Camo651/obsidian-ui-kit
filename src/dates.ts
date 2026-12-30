/** Dates are passed around as "2026-12-30" strings, in local time. */
export function parseDay(s: string): Date | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
	return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

export function isoDay(d: Date): string {
	const p = (n: number) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function sameDay(a: Date, b: Date): boolean {
	return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "Today · Wed, Dec 30", "Tomorrow · Thu, Dec 31", "Sat, Jan 2, 2027". */
export function formatDay(value: string): string {
	const d = parseDay(value);
	if (!d) return value;
	const today = new Date();
	const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
	const label = d.toLocaleDateString(undefined, {
		weekday: "short",
		month: "short",
		day: "numeric",
		...(d.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}),
	});
	if (sameDay(d, today)) return `Today · ${label}`;
	if (sameDay(d, tomorrow)) return `Tomorrow · ${label}`;
	return label;
}

/** "Today", "Yesterday", "Jan 2, 2027". */
export function formatDayShort(value: string): string {
	const d = parseDay(value);
	if (!d) return value;
	const today = new Date();
	const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
	const offset = Math.round((d.getTime() - start.getTime()) / 86400000);
	if (offset === 0) return "Today";
	if (offset === 1) return "Tomorrow";
	if (offset === -1) return "Yesterday";
	return d.toLocaleDateString(undefined, {
		month: "short",
		day: "numeric",
		...(d.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}),
	});
}

export function isPast(value: string): boolean {
	const d = parseDay(value);
	if (!d) return false;
	const t = new Date();
	return d < new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

/** 0 for Sunday, 1 for Monday, from the language Obsidian is set to. */
export function localeWeekStart(): number {
	const m = (window as unknown as { moment?: { localeData(): { firstDayOfWeek(): number } } }).moment;
	return m ? m.localeData().firstDayOfWeek() : 0;
}
