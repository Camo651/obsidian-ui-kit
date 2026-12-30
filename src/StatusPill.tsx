import type { ReactNode } from "react";

export type Tone = "muted" | "faint" | "blue" | "green" | "orange" | "purple" | "red";

/** A coloured dot and a word. Always pass the word: colour alone is not enough. */
export function StatusPill({
	tone = "muted",
	className,
	children,
}: {
	tone?: Tone;
	className?: string;
	children: ReactNode;
}) {
	return (
		<span className={`uik-pill is-${tone}` + (className ? ` ${className}` : "")}>
			<span className="uik-pill-dot" />
			{children}
		</span>
	);
}

/** The same pill for places React does not reach, like a search picker's rows. */
export function createStatusPill(parent: HTMLElement, text: string, tone: Tone = "muted"): HTMLElement {
	const pill = parent.createSpan({ cls: `uik-pill is-${tone}` });
	pill.createSpan({ cls: "uik-pill-dot" });
	pill.createSpan({ text });
	return pill;
}
