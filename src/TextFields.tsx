import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { useAutoGrow } from "./useAutoGrow";

/** A title you read until you click it. Enter or leaving saves; Escape puts it back. */
export function EditableTitle({
	value,
	className,
	render,
	onCommit,
}: {
	value: string;
	className?: string;
	/** Draw the title yourself, for example as Markdown. Pass on the class and the click. */
	render?: (props: { className: string; onClick: (e: MouseEvent) => void }) => ReactNode;
	onCommit: (next: string) => void;
}) {
	const [editing, setEditing] = useState(false);
	const [draft, setDraft] = useState(value);
	const ref = useRef<HTMLTextAreaElement | null>(null);
	useEffect(() => setDraft(value), [value]);
	useAutoGrow(ref, [draft, editing]);
	const cls = "uik-title" + (className ? ` ${className}` : "");
	if (!editing) {
		const props = {
			className: cls + " is-view",
			onClick: (e: MouseEvent) => {
				if (!(e.target as Element).closest("a")) setEditing(true);
			},
		};
		return <>{render ? render(props) : <div {...props}>{value}</div>}</>;
	}
	const commit = () => {
		setEditing(false);
		const next = draft.replace(/\s*\n\s*/g, " ").trim();
		if (next && next !== value) onCommit(next);
		else setDraft(value);
	};
	return (
		<textarea
			ref={ref}
			className={cls}
			rows={1}
			autoFocus
			value={draft}
			onChange={(e) => setDraft(e.target.value)}
			onBlur={commit}
			onKeyDown={(e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					commit();
				} else if (e.key === "Escape") {
					setDraft(value);
					setEditing(false);
				}
			}}
		/>
	);
}

/** A short note that looks like text until you touch it, and grows as you type. */
export function InlineNote({
	value,
	placeholder,
	onCommit,
}: {
	value: string;
	placeholder: string;
	onCommit: (next: string) => void;
}) {
	const [draft, setDraft] = useState(value);
	const ref = useRef<HTMLTextAreaElement | null>(null);
	useEffect(() => setDraft(value), [value]);
	useAutoGrow(ref, [draft]);
	return (
		<textarea
			ref={ref}
			className="uik-note"
			rows={1}
			value={draft}
			placeholder={placeholder}
			onChange={(e) => setDraft(e.target.value)}
			onBlur={() => {
				const next = draft.trim();
				if (next !== value) onCommit(next);
			}}
			onKeyDown={(e) => {
				if (e.key === "Enter" && !e.shiftKey) {
					e.preventDefault();
					(e.target as HTMLTextAreaElement).blur();
				}
			}}
		/>
	);
}

export function SearchBox({
	value,
	placeholder,
	onChange,
}: {
	value: string;
	placeholder: string;
	onChange: (next: string) => void;
}) {
	return (
		<div className="uik-search">
			<Icon name="search" />
			<input type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
		</div>
	);
}
