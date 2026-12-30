import { useMemo, useState } from "react";
import { Icon } from "./Icon";
import { isoDay, localeWeekStart, parseDay, sameDay } from "./dates";
import { ValueChip } from "./ValueChip";

interface CalendarOptions {
	/** Which days get a dot. Leave out for none. */
	hasNote?: (day: string) => boolean;
	/** 0 for Sunday. Defaults to the language's own. */
	weekStart?: number;
}

/** A month grid. `value` is the selected day, or "" for none. */
export function Calendar({
	value,
	onPick,
	hasNote,
	weekStart,
}: CalendarOptions & { value: string; onPick: (day: string) => void }) {
	const first = weekStart ?? localeWeekStart();
	const selected = parseDay(value);
	const [view, setView] = useState(() => {
		const base = selected ?? new Date();
		return new Date(base.getFullYear(), base.getMonth(), 1);
	});

	const days = useMemo(() => {
		const start = new Date(view);
		start.setDate(start.getDate() - ((start.getDay() - first + 7) % 7));
		return Array.from({ length: 42 }, (_, i) => {
			const d = new Date(start);
			d.setDate(start.getDate() + i);
			return d;
		});
	}, [view, first]);

	const weekdays = useMemo(() => {
		const sunday = new Date(2024, 0, 7);
		return Array.from({ length: 7 }, (_, i) => {
			const d = new Date(sunday);
			d.setDate(sunday.getDate() + ((first + i) % 7));
			return d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2);
		});
	}, [first]);

	const today = new Date();
	const turn = (by: number) => setView(new Date(view.getFullYear(), view.getMonth() + by, 1));
	const toToday = () => setView(new Date(today.getFullYear(), today.getMonth(), 1));

	return (
		<div className="uik-cal">
			<div className="uik-pop-header">
				<button className="uik-pop-nav" aria-label="Previous month" onClick={() => turn(-1)}>
					‹
				</button>
				<div className="uik-pop-center">
					<div className="uik-pop-title" onClick={toToday}>
						{view.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
					</div>
					<button className="uik-pop-today" aria-label="Jump to today" onClick={toToday}>
						<Icon name="calendar" />
					</button>
				</div>
				<button className="uik-pop-nav" aria-label="Next month" onClick={() => turn(1)}>
					›
				</button>
			</div>
			<div className="uik-pop-weekdays">
				{weekdays.map((w, i) => (
					<div key={i} className="uik-pop-weekday">
						{w}
					</div>
				))}
			</div>
			<div className="uik-pop-grid">
				{days.map((d) => {
					const day = isoDay(d);
					const cls = ["uik-pop-day"];
					if (d.getMonth() !== view.getMonth()) cls.push("is-outside");
					if (sameDay(d, today)) cls.push("is-today");
					if (selected && sameDay(d, selected)) cls.push("is-selected");
					if (hasNote?.(day)) cls.push("has-note");
					return (
						<div
							key={day}
							className={cls.join(" ")}
							data-uik-release=""
							data-uik-date={day}
							onClick={() => onPick(day)}
						>
							{d.getDate()}
						</div>
					);
				})}
			</div>
		</div>
	);
}

export interface DatePickerProps extends CalendarOptions {
	/** "2026-12-30", or "" for none. */
	value: string;
	placeholder: string;
	tone?: "normal" | "warn";
	format: (day: string) => string;
	onChange: (next: string | null) => void;
}

/** A chip that opens a calendar and can clear itself. */
export function DatePicker({ value, placeholder, tone, format, onChange, ...calendar }: DatePickerProps) {
	return (
		<ValueChip icon="calendar" text={value ? format(value) : null} placeholder={placeholder} tone={tone}>
			{(close) => (
				<>
					<Calendar
						{...calendar}
						value={value}
						onPick={(d) => {
							onChange(d);
							close();
						}}
					/>
					{value && (
						<div className="uik-pop-footer">
							<button
								className="uik-pop-clear"
								onClick={() => {
									onChange(null);
									close();
								}}
							>
								Clear date
							</button>
						</div>
					)}
				</>
			)}
		</ValueChip>
	);
}
