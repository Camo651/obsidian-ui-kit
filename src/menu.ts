import { type ReactNode, type RefObject, useEffect } from "react";
import { swallowGesture } from "./swallowGesture";

export interface MenuItem {
	key: string;
	label: string;
	icon?: string;
	/** Drawn in place of `icon`. */
	iconNode?: ReactNode;
	/** The current value, shown on the right. */
	hint?: string;
	danger?: boolean;
	/** The option that is in effect now. */
	active?: boolean;
	run?: () => void;
	children?: MenuEntry[];
	/** Any content in place of a submenu. Mark things to pick with `data-uik-release`. */
	panel?: (close: () => void) => ReactNode;
}

export type MenuEntry = MenuItem | "separator";

export interface MenuProps {
	x: number;
	y: number;
	entries: MenuEntry[];
	/** True when it opened mid-press, so letting go picks a row. */
	dragMode: boolean;
	onClose: () => void;
}

export function itemsOf(entries: MenuEntry[]): MenuItem[] {
	return entries.filter((e): e is MenuItem => e !== "separator");
}

export function opens(item: MenuItem | null | undefined): boolean {
	return !!(item?.children?.length || item?.panel);
}

/** Close on an outside press, a scroll, a resize or losing the window. The press does nothing else. */
export function useMenuDismiss(root: RefObject<HTMLElement | null>, onClose: () => void): void {
	useEffect(() => {
		const down = (e: Event) => {
			if (e.target instanceof Node && root.current?.contains(e.target)) return;
			swallowGesture();
			e.stopPropagation();
			e.stopImmediatePropagation();
			if (e.cancelable) e.preventDefault();
			onClose();
		};
		const id = window.setTimeout(() => {
			document.addEventListener("pointerdown", down, true);
			document.addEventListener("mousedown", down, true);
			document.addEventListener("touchstart", down, { capture: true, passive: false });
		}, 0);
		const scroll = (e: Event) => {
			if (e.target instanceof Node && root.current?.contains(e.target)) return;
			onClose();
		};
		window.addEventListener("blur", onClose);
		window.addEventListener("resize", onClose);
		window.addEventListener("scroll", scroll, true);
		return () => {
			window.clearTimeout(id);
			document.removeEventListener("pointerdown", down, true);
			document.removeEventListener("mousedown", down, true);
			document.removeEventListener("touchstart", down, true);
			window.removeEventListener("blur", onClose);
			window.removeEventListener("resize", onClose);
			window.removeEventListener("scroll", scroll, true);
		};
	}, [onClose]);
}
