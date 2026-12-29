import {
	type App,
	type Editor,
	type EditorPosition,
	EditorSuggest,
	type EditorSuggestContext,
	type EditorSuggestTriggerInfo,
	Notice,
} from "obsidian";
import { buildEquationBlock, EQUATION_COMMANDS, type EquationMode, matchEquationTrigger, paragraphRange, splitPrefix } from "./equation";
import { maskCodeRegions } from "./math-parsing";
import { focusNewField } from "./equation-focus";
import { EditorView } from "@codemirror/view";
import { FormulaLibraryModal } from "./formula-library";
import { hasFormulaPickerDescription } from "./statistics-formulas";
import { formulaSlashSuggestions, insertFormulaSlash, isFormulaSlashQuery, matchFormulaSlash } from "./formula-slash";

import { BINOMIAL_SLASH_NAME, insertBinomialSlash, matchBinomialSlash } from "./binomial-coefficient";

const binomialEntry = { mode: "binomial", name: BINOMIAL_SLASH_NAME, hint: "Insert a stacked binomial coefficient" } as const;
const formulaEntry = { mode: "formula", name: "formula", hint: "Search the offline formula library" } as const;
type FormulaResult = { mode: "formula-result"; name: string; hint: string; latex: string };
type Entry = (typeof EQUATION_COMMANDS)[number] | typeof binomialEntry | typeof formulaEntry | FormulaResult;

interface SuggestRegistry {
	editorSuggest?: { suggests?: unknown[] };
}

export interface EquationRange {
	from: EditorPosition;
	to: EditorPosition;
}

export interface EquationOptions {
	mode: Exclude<EquationMode, "inline">;
	/** Range of the typed "/equation", which is removed. */
	typed?: EquationRange;
	popup?: boolean;
	view?: EditorView | null;
}

function insideMathOrCode(before: string): boolean {
	const masked = maskCodeRegions(before);
	const fences = before.match(/^[\s>]*(```|~~~)/gm)?.length ?? 0;
	const dollars = masked.replace(/\\\$/g, "");
	const blocks = dollars.split("$$");
	const lastLine = blocks[blocks.length - 1].split("\n").pop() ?? "";
	return fences % 2 === 1 || blocks.length % 2 === 0 || (lastLine.split("$").length - 1) % 2 === 1;
}

function getView(editor: Editor): EditorView | null {
	const cm = (editor as unknown as { cm?: EditorView }).cm;
	if (cm?.dom) return cm;
	const active = activeDocument.activeElement?.closest<HTMLElement>(".cm-editor");
	return active ? EditorView.findFromDOM(active) : null;
}

export function convertToEquation(editor: Editor, options: EquationOptions, openPopup: () => void): void {
	const { typed, mode, popup } = options;
	const selected = !typed && editor.somethingSelected();
	const cursor = typed?.from ?? editor.getCursor(selected ? "from" : "head");
	const view = options.view ?? getView(editor);
	if (insideMathOrCode(editor.getRange({ line: 0, ch: 0 }, cursor))) {
		new Notice("The cursor is already inside math or code.");
		return;
	}
	const all = editor.getValue().split("\n");
	let first = cursor.line;
	let last = cursor.line;
	if (selected) {
		const end = editor.getCursor("to");
		last = end.ch === 0 && end.line > first ? end.line - 1 : end.line;
	} else if (mode === "block") {
		[first, last] = paragraphRange(all, cursor.line);
	}
	const source = all.slice(first, last + 1);
	if (typed) {
		const at = typed.from.line - first;
		const line = source[at];
		source[at] = `${line.slice(0, typed.from.ch).trimEnd()} ${line.slice(typed.to.ch).trimStart()}`.trimEnd();
	}
	if (source.some((line) => line.includes("$$") || /^[\s>]*(```|~~~)/.test(line))) {
		new Notice("This text already contains a math or code block.");
		return;
	}
	if (splitPrefix(source[0]).body.startsWith("|")) {
		// A display block cannot live inside a table, so use inline math
		const from = typed?.from ?? editor.getCursor("from");
		editor.replaceRange("$$", from, typed?.to ?? editor.getCursor("to"));
		editor.setCursor({ line: from.line, ch: from.ch + 1 });
		return;
	}
	const block = buildEquationBlock(source);
	// Keep a line below the block so the cursor can leave it
	const tail = last === all.length - 1 ? `\n${splitPrefix(source[0]).rest}` : "";
	const start = { line: first, ch: 0 };
	editor.replaceRange(block.lines.join("\n") + tail, start, { line: last, ch: all[last].length });
	editor.setCursor({ line: first + block.cursor.line, ch: block.cursor.ch });
	if (popup) {
		openPopup();
		return;
	}
	const from = editor.posToOffset(start);
	focusNewField(view, from, from + block.lines.join("\n").length);
}

export class EquationSuggest extends EditorSuggest<Entry> {
	constructor(
		app: App,
		private readonly enabled: () => boolean,
		private readonly openPopup: (editor: Editor) => void,
		private readonly openInlinePopup: (editor: Editor, range: EquationRange) => void,
		private readonly inlineWidgetEnabled: () => boolean,
		private readonly yieldBinomialSlash: () => boolean
	) {
		super(app);
	}

	/** Moves ahead of other slash menus, which would otherwise hide "/equation". */
	prioritise(): void {
		// Not part of the public API, so it may be missing
		const list = (this.app.workspace as unknown as SuggestRegistry).editorSuggest?.suggests;
		const at = list?.indexOf(this) ?? -1;
		if (list && at > 0) {
			list.unshift(...list.splice(at, 1));
		}
	}

	// Never call into other menus from here: two menus doing that can loop and freeze the app
	onTrigger(cursor: EditorPosition, editor: Editor): EditorSuggestTriggerInfo | null {
		if (!this.enabled()) {
			return null;
		}
		const before = editor.getLine(cursor.line).slice(0, cursor.ch);
		const match = matchEquationTrigger(before) ?? matchFormulaSlash(before) ?? (this.yieldBinomialSlash() ? null : matchBinomialSlash(before));
		if (!match) {
			return null;
		}
		const start = { line: cursor.line, ch: match.start };
		if (insideMathOrCode(editor.getRange({ line: 0, ch: 0 }, start))) {
			return null;
		}
		return { start, end: cursor, query: match.query };
	}

	getSuggestions(context: EditorSuggestContext): Entry[] {
		if (context.query === BINOMIAL_SLASH_NAME) return this.yieldBinomialSlash() ? [] : [binomialEntry];
		if (isFormulaSlashQuery(context.query)) {
			const results: FormulaResult[] = formulaSlashSuggestions(context.query).map((entry) => ({ mode: "formula-result", name: entry.name, hint: hasFormulaPickerDescription(entry.id) ? entry.description : entry.topic, latex: entry.latex }));
			return [...results, formulaEntry];
		}
		return EQUATION_COMMANDS.filter((command) => command.name.startsWith(context.query));
	}

	renderSuggestion(entry: Entry, el: HTMLElement): void {
		el.addClass("mathpad-equation-suggestion");
		el.createSpan({ cls: "mathpad-equation-name", text: entry.mode === "formula-result" ? entry.name : `/${entry.name}` });
		el.createSpan({ cls: "mathpad-equation-hint", text: entry.hint });
		if (entry.mode === "binomial" || entry.mode === "formula" || entry.mode === "formula-result") return;
		el.createSpan({ cls: "mathpad-equation-popup", text: "↗", attr: { "aria-label": "Open in popup" } });
	}

	selectSuggestion(entry: Entry, evt: MouseEvent | KeyboardEvent): void {
		const context = this.context;
		if (!context) {
			return;
		}
		if (entry.mode === "formula-result") {
			const { editor, start, end } = context;
			this.close();
			insertFormulaSlash(editor, start, end, entry.latex);
			return;
		}
		if (entry.mode === "formula") {
			const { editor, start, end, query } = context;
			const expected = editor.getRange(start, end);
			this.close();
			new FormulaLibraryModal(this.app, (latex) => {
				if (editor.getRange(start, end) !== expected) {
					new Notice("The original formula command changed; choose it again.");
					return false;
				}
				insertFormulaSlash(editor, start, end, latex);
				return true;
			}, query.startsWith("formula ") ? query.slice("formula ".length) : "").open();
			return;
		}
		if (entry.mode === "binomial") {
			const { editor, start, end } = context;
			this.close();
			if (!this.yieldBinomialSlash()) insertBinomialSlash(editor, start, end);
			return;
		}
		const popup = !!(evt.target as HTMLElement | null)?.closest?.(".mathpad-equation-popup");
		if (entry.mode === "inline") {
			const { editor, start: from, end: to } = context;
			const view = getView(editor);
			this.close();
			if (popup || !view || !this.inlineWidgetEnabled()) {
				this.openInlinePopup(editor, { from, to });
				return;
			}
			const at = editor.posToOffset(from);
			// Empty inline math needs a space between its two dollar signs.
			editor.replaceRange("$ $", from, to);
			editor.setCursor({ line: from.line, ch: from.ch + 1 });
			focusNewField(view, at, at + 3);
			return;
		}
		const view = getView(context.editor);
		this.close();
		convertToEquation(
			context.editor,
			{ mode: entry.mode, typed: { from: context.start, to: context.end }, popup, view },
			() => this.openPopup(context.editor)
		);
	}
}
