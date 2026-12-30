import { type ReactNode, useState } from "react";

/** The first few items, a link for the rest, and a line for when there are none. */
export function ShowMore<T>({
	items,
	limit,
	render,
	empty,
}: {
	items: readonly T[];
	limit: number;
	render: (item: T) => ReactNode;
	empty: string;
}) {
	const [shown, setShown] = useState(limit);
	if (items.length === 0) return <div className="uik-empty">{empty}</div>;
	return (
		<>
			{items.slice(0, shown).map((item) => render(item))}
			{items.length > shown && (
				<div className="uik-more" onClick={() => setShown(shown + limit * 2)}>
					Show {Math.min(items.length - shown, limit * 2)} more
				</div>
			)}
		</>
	);
}
