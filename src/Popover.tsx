import { type ReactNode, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { attachPopover } from "./popoverDom";

/** A box under its anchor that closes on an outside press or Escape. */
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
	const close = useRef(onClose);
	close.current = onClose;
	useLayoutEffect(
		() => (ref.current ? attachPopover(ref.current, anchor, () => close.current()) : undefined),
		[anchor],
	);
	return createPortal(
		<div
			ref={ref}
			className={"uik-pop" + (className ? ` ${className}` : "")}
			onClick={(e) => e.stopPropagation()}
			onPointerDown={(e) => e.stopPropagation()}
		>
			{children}
		</div>,
		document.body,
	);
}
