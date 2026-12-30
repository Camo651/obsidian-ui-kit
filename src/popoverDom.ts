const GAP = 4;
const EDGE = 8;

/**
 * Keep a box under its anchor: above when there is no room below, and always
 * on screen. Calls `onClose` on an outside press or Escape. Returns a cleanup.
 */
export function attachPopover(el: HTMLElement, anchor: HTMLElement, onClose: () => void): () => void {
	el.style.position = "fixed";
	const place = () => {
		const r = anchor.getBoundingClientRect();
		const w = el.offsetWidth;
		const h = el.offsetHeight;
		let left = Math.round(r.left);
		if (left + w + EDGE > window.innerWidth) left = Math.max(EDGE, window.innerWidth - w - EDGE);
		let top = Math.round(r.bottom + GAP);
		if (top + h + EDGE > window.innerHeight) top = Math.max(EDGE, Math.round(r.top - h - GAP));
		el.style.top = `${top}px`;
		el.style.left = `${left}px`;
	};
	const down = (e: PointerEvent) => {
		const t = e.target as Node;
		if (!el.contains(t) && !anchor.contains(t)) onClose();
	};
	const key = (e: KeyboardEvent) => {
		if (e.key === "Escape") onClose();
	};
	place();
	// Wait a tick, or the press that opened it would close it again.
	const timer = window.setTimeout(() => document.addEventListener("pointerdown", down, true), 0);
	document.addEventListener("keydown", key, true);
	window.addEventListener("resize", place, true);
	window.addEventListener("scroll", place, true);
	return () => {
		window.clearTimeout(timer);
		document.removeEventListener("pointerdown", down, true);
		document.removeEventListener("keydown", key, true);
		window.removeEventListener("resize", place, true);
		window.removeEventListener("scroll", place, true);
	};
}

/** Open a popover without React. `fill` draws its content. Returns a close function. */
export function openPopover(anchor: HTMLElement, fill: (el: HTMLElement, close: () => void) => void): () => void {
	const el = document.body.createDiv({ cls: "uik-pop" });
	let detach = () => {};
	let open = true;
	const close = () => {
		if (!open) return;
		open = false;
		detach();
		el.remove();
	};
	fill(el, close);
	detach = attachPopover(el, anchor, close);
	return close;
}
