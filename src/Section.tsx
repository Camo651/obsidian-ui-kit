import { type ReactNode, useState } from "react";
import { Icon } from "./Icon";

/** A block of a page: icon, title, count, and something on the right. */
export function Section({
	title,
	icon,
	count,
	extra,
	collapsible = false,
	children,
}: {
	title: string;
	icon?: string;
	count?: number;
	extra?: ReactNode;
	/** Click the heading to fold it. Starts open. */
	collapsible?: boolean;
	children: ReactNode;
}) {
	const [open, setOpen] = useState(true);
	return (
		<section className="uik-section">
			<div
				className={"uik-section-head" + (collapsible ? " is-collapsible" : "")}
				aria-expanded={collapsible ? open : undefined}
				onClick={collapsible ? () => setOpen(!open) : undefined}
			>
				{icon && <Icon name={icon} />}
				<span className="uik-section-title">{title}</span>
				{count != null && <span className="uik-count">{count}</span>}
				{extra != null && <span className="uik-section-extra">{extra}</span>}
			</div>
			{open && children}
		</section>
	);
}

/** The smaller heading used inside a side panel. Children go on the right. */
export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
	return (
		<div className="uik-panel-section">
			<span>{title}</span>
			{children}
		</div>
	);
}

/** A sidebar about one thing: what it is, its parts, then actions at the bottom. */
export function SidePanel({
	header,
	actions,
	className,
	children,
}: {
	header: ReactNode;
	actions?: ReactNode;
	className?: string;
	children: ReactNode;
}) {
	return (
		<div className={"uik-panel" + (className ? ` ${className}` : "")}>
			<div className="uik-panel-header">{header}</div>
			{children}
			{actions && <div className="uik-panel-actions">{actions}</div>}
		</div>
	);
}
