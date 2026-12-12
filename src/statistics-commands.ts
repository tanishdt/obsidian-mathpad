import type { MathfieldElement } from "mathlive";
import { STATISTICS_COMMANDS } from "./statistics-formulas";

const macroEntries = Object.fromEntries(Array.from(STATISTICS_COMMANDS, ([command, def]) => [command, { def, captureSelection: true }]));

/** Use MathLive's own autocomplete. Once accepted, replace the macro with editable LaTeX. */
export function attachStatisticsCommands(field: MathfieldElement): WeakSet<KeyboardEvent> {
	field.addEventListener("mount", () => { field.macros = { ...field.macros, ...macroEntries }; });
	const latexEnter = new WeakSet<KeyboardEvent>();
	field.addEventListener("keydown", (event: KeyboardEvent) => {
		if (event.key === "Enter" && field.mode === "latex") latexEnter.add(event);
	}, { capture: true });

	let wasLatex = false;
	field.addEventListener("mode-change", () => {
		const completing = wasLatex && field.mode === "math";
		wasLatex = field.mode === "latex";
		if (!completing) return;
		// MathLive removes the command buffer, then changes mode before inserting its completion.
		const start = field.position;
		queueMicrotask(() => {
			if (!field.isConnected || field.mode !== "math" || start >= field.position) return;
			const end = field.position;
			const command = /^\\([a-zA-Z]+)$/.exec(field.getValue(start, end))?.[1];
			const latex = command ? STATISTICS_COMMANDS.get(command) : undefined;
			if (latex === undefined) return;
			field.selection = { ranges: [[start, end]] };
			field.insert(latex, { format: "latex", insertionMode: "replaceSelection", selectionMode: "after" });
		});
	});
	return latexEnter;
}
