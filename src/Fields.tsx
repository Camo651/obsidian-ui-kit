import type { ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * A group of labelled fields. Labels sit beside their values, or above them
 * with `stacked`, which suits a narrow sidebar.
 */
export function FieldList({
	stacked = false,
	className,
	children,
}: {
	stacked?: boolean;
	className?: string;
	children: ReactNode;
}) {
	return (
		<div className={"uik-fields" + (stacked ? " is-stacked" : "") + (className ? ` ${className}` : "")}>
			{children}
		</div>
	);
}

/** An icon and label with any control as its value. Goes inside a FieldList. */
export function LabeledField({ label, icon, children }: { label: string; icon: string; children: ReactNode }) {
	return (
		<div className="uik-field">
			<div className="uik-field-label">
				<Icon name={icon} />
				<span>{label}</span>
			</div>
			<div className="uik-field-value">{children}</div>
		</div>
	);
}
