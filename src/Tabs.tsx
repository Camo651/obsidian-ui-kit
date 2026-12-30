import { Icon } from "./Icon";

export interface TabItem<T extends string> {
	id: T;
	label: string;
	icon: string;
	count?: number;
}

/** Switch between views of the same page. */
export function Tabs<T extends string>({
	tabs,
	active,
	onSelect,
}: {
	tabs: readonly TabItem<T>[];
	active: T;
	onSelect: (id: T) => void;
}) {
	return (
		<div className="uik-tabs" role="tablist">
			{tabs.map((t) => (
				<button
					key={t.id}
					role="tab"
					aria-selected={active === t.id}
					className={"uik-tab" + (active === t.id ? " is-active" : "")}
					onClick={() => onSelect(t.id)}
				>
					<Icon name={t.icon} />
					<span>{t.label}</span>
					{t.count != null && <span className="uik-tab-count">{t.count}</span>}
				</button>
			))}
		</div>
	);
}
