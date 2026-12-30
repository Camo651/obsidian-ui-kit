export type Tone = "muted" | "faint" | "blue" | "green" | "orange" | "purple" | "red";

/** The status pill for places React does not reach, like a search picker's rows. */
export function createStatusPill(parent: HTMLElement, text: string, tone: Tone = "muted"): HTMLElement {
	const pill = parent.createSpan({ cls: `uik-pill is-${tone}` });
	pill.createSpan({ cls: "uik-pill-dot" });
	pill.createSpan({ text });
	return pill;
}
