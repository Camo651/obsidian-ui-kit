import { type Modal, Platform } from "obsidian";

/** True where a dialog should be a drawer: phones and narrow windows. */
export function wantsDrawer(): boolean {
	return Platform.isPhone || window.innerWidth < 600;
}

/**
 * Turn a modal into a sheet that rises from the bottom and stays above the
 * keyboard. Call from `onOpen`, and call what it returns from `onClose`.
 */
export function dockAsDrawer(modal: Modal): () => void {
	const container = modal.containerEl;
	container.addClass("uik-drawer");
	modal.modalEl.addClass("uik-drawer-sheet");
	const vv = window.visualViewport;
	let reported = 0;
	const update = () => {
		const height = vv ? vv.height : window.innerHeight;
		const measured = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
		const keyboard = measured > 40 ? measured : reported;
		const space = Math.min(height, window.innerHeight - keyboard);
		container.style.setProperty("--uik-drawer-space", `${space}px`);
		container.style.setProperty("--uik-drawer-keyboard", `${keyboard}px`);
		container.toggleClass("has-keyboard", keyboard > 40);
		const focused = modal.modalEl.querySelector<HTMLElement>(":focus");
		if (focused && keyboard > 40) focused.scrollIntoView({ block: "nearest" });
	};
	update();
	if (vv) {
		vv.addEventListener("resize", update);
		vv.addEventListener("scroll", update);
	}
	window.addEventListener("resize", update);
	const onShow = (e: Event) => {
		const h = (e as Event & { keyboardHeight?: number }).keyboardHeight;
		reported = typeof h === "number" ? h : 0;
		update();
	};
	const onHide = () => {
		reported = 0;
		update();
	};
	window.addEventListener("keyboardWillShow", onShow);
	window.addEventListener("keyboardDidShow", onShow);
	window.addEventListener("keyboardWillHide", onHide);
	return () => {
		window.removeEventListener("keyboardWillShow", onShow);
		window.removeEventListener("keyboardDidShow", onShow);
		window.removeEventListener("keyboardWillHide", onHide);
		vv?.removeEventListener("resize", update);
		vv?.removeEventListener("scroll", update);
		window.removeEventListener("resize", update);
	};
}
