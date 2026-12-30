import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

export interface MountedRoot {
	unmount(): void;
}

/** Mount React inside an Obsidian view, modal or widget. Unmount when the host closes. */
export function mountRoot(container: Element | DocumentFragment, element: ReactNode, sync = false): MountedRoot {
	const root = createRoot(container);
	if (sync) flushSync(() => root.render(element));
	else root.render(element);
	return { unmount: () => root.unmount() };
}
