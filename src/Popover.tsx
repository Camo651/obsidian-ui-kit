import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const GAP = 4;
const EDGE = 8;

/**
 * A box under its anchor. Flips above when there is no room below, stays on
 * screen, and closes on an outside press or Escape.
 */
export function Popover({
	anchor,
	className,
	onClose,
	children,
}: {
	anchor: HTMLElement;
	className?: string;
	onClose: () => void;
	children: ReactNode;
}) {
	const ref = useRef<HTMLDivElement | null>(null);
	const [pos, setPos] = useState({ top: 0, left: 0 });

	useLayoutEffect(() => {
		const place = () => {
			const el = ref.current;
			if (!el) return;
			const r = anchor.getBoundingClientRect();
			const w = el.offsetWidth;
			const h = el.offsetHeight;
			let left = Math.round(r.left);
			if (left + w + EDGE > window.innerWidth) left = Math.max(EDGE, window.innerWidth - w - EDGE);
			let top = Math.round(r.bottom + GAP);
			if (top + h + EDGE > window.innerHeight) top = Math.max(EDGE, Math.round(r.top - h - GAP));
			setPos({ top, left });
		};
		place();
		window.addEventListener("resize", place, true);
		window.addEventListener("scroll", place, true);
		return () => {
			window.removeEventListener("resize", place, true);
			window.removeEventListener("scroll", place, true);
		};
	}, [anchor]);

	const close = useRef(onClose);
	close.current = onClose;
	useEffect(() => {
		const down = (e: PointerEvent) => {
			const t = e.target as Node;
			if (ref.current?.contains(t) || anchor.contains(t)) return;
			close.current();
		};
		const key = (e: KeyboardEvent) => {
			if (e.key === "Escape") close.current();
		};
		const timer = window.setTimeout(() => document.addEventListener("pointerdown", down, true), 0);
		document.addEventListener("keydown", key, true);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("pointerdown", down, true);
			document.removeEventListener("keydown", key, true);
		};
	}, [anchor]);

	return createPortal(
		<div
			ref={ref}
			className={"uik-pop" + (className ? ` ${className}` : "")}
			style={{ position: "fixed", top: pos.top, left: pos.left }}
			onClick={(e) => e.stopPropagation()}
			onPointerDown={(e) => e.stopPropagation()}
		>
			{children}
		</div>,
		document.body,
	);
}
