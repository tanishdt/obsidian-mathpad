import type { Editor, EditorPosition } from "obsidian";
import { searchOfflineFormulas } from "./formula-search";
import { toMathJaxLatex } from "./mathjax-compat";

/** A dedicated /formula namespace never takes over a bare slash or division. */
export function matchFormulaSlash(before: string): { query: string; start: number } | null {
	const match = /(?:^|\s)\/(for[a-z]*)(?:[ \t]+([^\r\n]*))?$/i.exec(before);
	if (!match) return null;
	const command = match[1].toLowerCase();
	if (!"formula".startsWith(command) || (command !== "formula" && match[2] !== undefined)) return null;
	const term = match[2]?.trim() ?? "";
	if (term.length > 120 || /[$\x60]/.test(term)) return null;
	const start = match.index + match[0].indexOf("/");
	// Unclosed inline-code runs are not ordinary note prose.
	let ticks = 0;
	for (const run of before.slice(0, start).matchAll(/\\.|[\x60]+/g)) {
		if (run[0][0] !== "\x60") continue;
		if (ticks === 0) ticks = run[0].length;
		else if (ticks === run[0].length) ticks = 0;
	}
	if (ticks) return null;
	return { query: term ? "formula " + term : command, start };
}

export function isFormulaSlashQuery(query: string): boolean {
	const command = query.split(" ", 1)[0].toLowerCase();
	return command.length >= 3 && "formula".startsWith(command);
}

export function formulaSlashSuggestions(query: string) {
	const term = query.startsWith("formula ") ? query.slice("formula ".length).trim() : "";
	return term ? searchOfflineFormulas(term, 12) : [];
}

export function insertFormulaSlash(editor: Pick<Editor, "replaceRange" | "setCursor">, from: EditorPosition, to: EditorPosition, latex: string): void {
	const value = "$" + toMathJaxLatex(latex) + "$";
	editor.replaceRange(value, from, to);
	editor.setCursor({ line: from.line, ch: from.ch + value.length });
}
