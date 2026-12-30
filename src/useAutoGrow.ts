import { type RefObject, useLayoutEffect } from "react";

/**
 * Keep a textarea exactly as tall as its text. Pass whatever changes the text
 * or swaps the element in `deps`, and any border height in `extra`.
 */
export function useAutoGrow(ref: RefObject<HTMLTextAreaElement | null>, deps: readonly unknown[], extra = 0): void {
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		let width = -1;
		const fit = () => {
			// In a closed side panel or a background tab everything measures 0. Wait until it's shown.
			if (!el.clientWidth) return;
			width = el.clientWidth;
			el.style.height = "auto";
			el.style.height = `${el.scrollHeight + extra}px`;
		};
		fit();
		const watch = new ResizeObserver(() => el.clientWidth !== width && fit());
		watch.observe(el);
		return () => watch.disconnect();
	}, deps);
}
