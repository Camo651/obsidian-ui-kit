import { useEffect, useRef } from "react";
import { setIcon } from "obsidian";

/** One Lucide icon, sized to the text beside it. */
export function Icon({ name, className }: { name: string; className?: string }) {
	const ref = useRef<HTMLSpanElement | null>(null);
	useEffect(() => {
		if (ref.current) setIcon(ref.current, name);
	}, [name]);
	return <span ref={ref} className={"uik-icon " + (className ?? "")} />;
}
