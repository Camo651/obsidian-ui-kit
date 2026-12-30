import { type RefObject, useLayoutEffect } from "react";

/**
 * Keep a textarea exactly as tall as its text. Pass whatever changes the text
 * or swaps the element in `deps`, and any border height in `extra`.
 */
export function useAutoGrow(ref: RefObject<HTMLTextAreaElement | null>, deps: readonly unknown[], extra = 0): void {
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		el.style.height = "auto";
		el.style.height = `${el.scrollHeight + extra}px`;
	}, deps);
}
