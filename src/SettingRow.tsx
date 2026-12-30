import type { ReactNode } from "react";

/** A row on a settings screen, matching Obsidian's own. */
export function SettingRow({ name, desc, children }: { name: string; desc?: string; children: ReactNode }) {
	return (
		<div className="setting-item">
			<div className="setting-item-info">
				<div className="setting-item-name">{name}</div>
				{desc && <div className="setting-item-description">{desc}</div>}
			</div>
			<div className="setting-item-control">{children}</div>
		</div>
	);
}
