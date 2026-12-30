import { useState } from "react";
import { ValueChip } from "./ValueChip";

interface PresetOptions {
	presets: readonly number[];
	format: (value: number) => string;
	/** Read what was typed. Null when it makes no sense. */
	parse: (text: string) => number | null;
	inputPlaceholder: string;
	/** The line under the box. `parsed` is null while the text can't be read. */
	hint: (text: string, parsed: number | null) => string;
}

function PresetPanel({
	value,
	presets,
	format,
	parse,
	inputPlaceholder,
	hint,
	onPick,
}: PresetOptions & { value: number | null; onPick: (next: number | null) => void }) {
	const [text, setText] = useState(value != null ? format(value) : "");
	const parsed = parse(text);
	return (
		<>
			<div className="uik-presets">
				{presets.map((p) => (
					<button
						key={p}
						className={"uik-preset" + (value === p ? " is-selected" : "")}
						onClick={() => onPick(p)}
					>
						{format(p)}
					</button>
				))}
			</div>
			<input
				type="text"
				className="uik-preset-input"
				placeholder={inputPlaceholder}
				value={text}
				onChange={(e) => setText(e.target.value)}
				onKeyDown={(e) => {
					if (e.key !== "Enter") return;
					e.preventDefault();
					e.stopPropagation();
					if (parsed != null) onPick(parsed);
					else if (!text.trim()) onPick(null);
				}}
			/>
			<div className="uik-preset-foot">
				<span>{hint(text.trim(), parsed)}</span>
				{value != null && (
					<button className="uik-pop-clear" onClick={() => onPick(null)}>
						Clear
					</button>
				)}
			</div>
		</>
	);
}

/** A chip that opens a grid of quick values, with a box for anything else. */
export function PresetPicker({
	icon,
	value,
	placeholder,
	onChange,
	...options
}: PresetOptions & {
	icon: string;
	value: number | null;
	placeholder: string;
	onChange: (next: number | null) => void;
}) {
	return (
		<ValueChip
			icon={icon}
			text={value != null ? options.format(value) : null}
			placeholder={placeholder}
			popoverClass="uik-preset-pop"
		>
			{(close) => (
				<PresetPanel
					{...options}
					value={value}
					onPick={(next) => {
						onChange(next);
						close();
					}}
				/>
			)}
		</ValueChip>
	);
}
