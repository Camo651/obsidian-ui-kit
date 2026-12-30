import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { pressable } from "./press";

/** A text button. Name the action on it, and keep to one `primary` per screen. */
export function Button({
	kind = "plain",
	icon,
	badge,
	chevron,
	active = false,
	disabled = false,
	className,
	onClick,
	children,
}: {
	/** `danger` is only for something that destroys. */
	kind?: "plain" | "primary" | "danger";
	icon?: string;
	/** A small count after the text. Hidden at 0. */
	badge?: number;
	/** Shows that the button opens a panel, and whether it is open. */
	chevron?: "open" | "closed";
	active?: boolean;
	disabled?: boolean;
	className?: string;
	onClick: () => void;
	children: ReactNode;
}) {
	const cls = ["uik-btn"];
	if (kind === "primary") cls.push("mod-cta");
	if (kind === "danger") cls.push("mod-warning");
	if (active) cls.push("is-active");
	if (className) cls.push(className);
	return (
		<button
			type="button"
			className={cls.join(" ")}
			disabled={disabled}
			aria-expanded={chevron ? chevron === "open" : undefined}
			onClick={onClick}
		>
			{icon && <Icon name={icon} />}
			{children}
			{!!badge && <span className="uik-badge">{badge}</span>}
			{chevron && <Icon name="chevron-down" className={"uik-btn-chevron" + (chevron === "open" ? " is-open" : "")} />}
		</button>
	);
}

/** A quiet action in text, like "Add filter". */
export function TextButton({
	icon,
	className,
	onClick,
	children,
}: {
	icon?: string;
	className?: string;
	onClick: () => void;
	children: ReactNode;
}) {
	return (
		<span className={"uik-link" + (icon ? " has-icon" : "") + (className ? ` ${className}` : "")} {...pressable(onClick)}>
			{icon && <Icon name={icon} />}
			{children}
		</span>
	);
}

/** A button that is only an icon. The label is read out and shown on hover. */
export function IconButton({
	icon,
	label,
	tone,
	disabled = false,
	className,
	onClick,
}: {
	icon: string;
	label: string;
	/** `accept` and `discard` colour on hover; `quiet` is fainter. */
	tone?: "accept" | "discard" | "quiet";
	disabled?: boolean;
	className?: string;
	onClick: () => void;
}) {
	return (
		<span
			className={
				"clickable-icon uik-act" +
				(tone ? ` is-${tone}` : "") +
				(disabled ? " is-disabled" : "") +
				(className ? ` ${className}` : "")
			}
			aria-label={label}
			aria-disabled={disabled || undefined}
			{...pressable((e) => {
				e.stopPropagation();
				if (!disabled) onClick();
			})}
		>
			<Icon name={icon} />
		</span>
	);
}
