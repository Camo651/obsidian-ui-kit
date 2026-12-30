import { forwardRef, type ReactNode } from "react";
import { Icon } from "./Icon";
import { pressable } from "./press";

export interface ChipProps {
	icon?: string;
	/** Drawn in place of `icon`. */
	iconNode?: ReactNode;
	/** Null shows the placeholder. */
	text: ReactNode | null;
	placeholder?: string;
	tone?: "normal" | "warn";
	onClick?: () => void;
	/** Adds a cross that clears the value. */
	onClear?: () => void;
}

/** A small value to change, clear or follow. Put chips in a ChipRow to give them outlines. */
export const Chip = forwardRef<HTMLSpanElement, ChipProps>(function Chip(
	{ icon, iconNode, text, placeholder, tone = "normal", onClick, onClear },
	ref,
) {
	return (
		<span
			ref={ref}
			className={
				"uik-chip" +
				(text == null ? " is-empty" : "") +
				(tone === "warn" ? " is-warn" : "") +
				(onClick ? "" : " is-still")
			}
			{...(onClick ? pressable(onClick) : {})}
		>
			{iconNode ?? (icon && <Icon name={icon} />)}
			<span className="uik-chip-text">{text ?? placeholder}</span>
			{onClear && text != null && (
				<span
					className="uik-chip-clear"
					aria-label="Clear"
					{...pressable((e) => {
						e.stopPropagation();
						onClear();
					})}
				>
					<Icon name="x" />
				</span>
			)}
		</span>
	);
});

/** A wrapping row of outlined chips, as at the bottom of a form. */
export function ChipRow({ children }: { children: ReactNode }) {
	return <div className="uik-chips">{children}</div>;
}

/** One of several chosen values, with a cross to take it away. */
export function Tag({ children, onRemove }: { children: string; onRemove?: () => void }) {
	return (
		<span className="uik-tag">
			{children}
			{onRemove && (
				<span className="uik-tag-x" aria-label={`Remove ${children}`} {...pressable(onRemove)}>
					<Icon name="x" />
				</span>
			)}
		</span>
	);
}
