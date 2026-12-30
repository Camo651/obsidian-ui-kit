import { Icon } from "./Icon";

export interface Segment<T extends string> {
	value: T;
	label: string;
	icon?: string;
	hint?: string;
}

/** Pick exactly one of two to four short options. */
export function SegmentedPicker<T extends string>({
	label,
	options,
	value,
	onChange,
}: {
	/** Read out by screen readers. */
	label: string;
	options: readonly Segment<T>[];
	value: T;
	onChange: (next: T) => void;
}) {
	return (
		<span className="uik-segments" role="radiogroup" aria-label={label}>
			{options.map((o) => (
				<button
					key={o.value}
					type="button"
					role="radio"
					aria-checked={value === o.value}
					title={o.hint}
					className={"uik-segment" + (value === o.value ? " is-selected" : "")}
					onClick={() => onChange(o.value)}
				>
					{o.icon && <Icon name={o.icon} />}
					{o.label}
				</button>
			))}
		</span>
	);
}
