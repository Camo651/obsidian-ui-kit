import { type ReactNode, useCallback, useRef, useState } from "react";
import { Chip } from "./Chip";
import { Popover } from "./Popover";

/** A small value that opens a popover when pressed. DatePicker and PresetPicker are built on it. */
export function ValueChip({
	icon,
	text,
	placeholder,
	tone = "normal",
	popoverClass,
	children,
}: {
	icon: string;
	/** Null shows the placeholder. */
	text: string | null;
	placeholder: string;
	tone?: "normal" | "warn";
	popoverClass?: string;
	children: (close: () => void) => ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLSpanElement | null>(null);
	const close = useCallback(() => setOpen(false), []);
	return (
		<>
			<Chip
				ref={ref}
				icon={icon}
				text={text}
				placeholder={placeholder}
				tone={tone}
				onClick={() => setOpen((o) => !o)}
			/>
			{open && ref.current && (
				<Popover anchor={ref.current} className={popoverClass} onClose={close}>
					{children(close)}
				</Popover>
			)}
		</>
	);
}
