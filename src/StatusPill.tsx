import type { ReactNode } from "react";
import type { Tone } from "./tone";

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
