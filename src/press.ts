import type { KeyboardEvent, MouseEvent } from "react";

/** Make any element work like a button: focus, Enter and Space, and screen readers. */
export function pressable(onPress: (e: MouseEvent | KeyboardEvent) => void) {
	return {
		role: "button",
		tabIndex: 0,
		onClick: (e: MouseEvent) => onPress(e),
		onKeyDown: (e: KeyboardEvent) => {
			if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
			e.preventDefault();
			e.stopPropagation();
			onPress(e);
		},
	};
}
