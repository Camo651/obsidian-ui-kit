/** A thin bar. `value` runs from 0 to 100. Put the numbers beside it as text. */
export function ProgressBar({ value }: { value: number }) {
	return (
		<span className="uik-progress">
			<span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
		</span>
	);
}
