import { useLayoutEffect, useRef } from "react";
import { type CalendarOptions, renderCalendar } from "./calendarDom";
import { ValueChip } from "./ValueChip";

/** A month grid. */
export function Calendar(props: CalendarOptions) {
	const host = useRef<HTMLDivElement | null>(null);
	const redraw = useRef<((next: CalendarOptions) => void) | null>(null);
	const latest = useRef(props);
	latest.current = props;
	const { value, weekStart } = props;
	useLayoutEffect(() => {
		// Always reads the newest callbacks, so a new function alone never redraws the grid.
		const options: CalendarOptions = {
			value,
			weekStart,
			onPick: (day) => latest.current.onPick(day),
			hasNote: (day) => latest.current.hasNote?.(day) ?? false,
		};
		if (redraw.current) redraw.current(options);
		else if (host.current) redraw.current = renderCalendar(host.current, options);
	}, [value, weekStart]);
	return <div ref={host} />;
}

export interface DatePickerProps extends Pick<CalendarOptions, "hasNote" | "weekStart"> {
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
