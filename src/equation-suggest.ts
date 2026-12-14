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
import type { MathfieldElement } from "mathlive";

type Entry = (typeof EQUATION_COMMANDS)[number];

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
}

function insideMathOrCode(before: string): boolean {
	const masked = maskCodeRegions(before);
	const fences = before.match(/^[\s>]*(```|~~~)/gm)?.length ?? 0;
	const dollars = masked.replace(/\\\$/g, "");
	const blocks = dollars.split("$$");
	const lastLine = blocks[blocks.length - 1].split("\n").pop() ?? "";
	return fences % 2 === 1 || blocks.length % 2 === 0 || (lastLine.split("$").length - 1) % 2 === 1;
}

/** Focus the new widget after the slash menu and CodeMirror finish updating the note. */
function focusNewField(editor: Editor, from: number, to: number): void {
	const view = (editor as unknown as { cm?: { dom: HTMLElement } }).cm;
	if (!view) return;
	const doc = view.dom.ownerDocument;
	const win = doc.defaultView;
	if (!win) return;
	let attempts = 16;
	let settled = false;
	const step = () => {
		if (!view.dom.isConnected) return;
		const active = doc.activeElement;
		if (active && active !== doc.body && !view.dom.contains(active)) return;
		const field = Array.from(view.dom.querySelectorAll<HTMLElement>("math-field[data-from][data-to]")).find((el) => {
			const first = Number(el.dataset.from), last = Number(el.dataset.to);
			return first >= from && last <= to && last >= first && !el.closest(".hidden") && el.getClientRects().length > 0;
		}) as MathfieldElement | undefined;
		if (active?.closest("math-field") && active.closest("math-field") !== field) return;
		if (field && doc.activeElement === field) {
			if (settled) return;
			settled = true;
			field.position = field.lastOffset;
			win.requestAnimationFrame(step);
			return;
		}
		const cursor = editor.posToOffset(editor.getCursor());
		if (cursor < from || cursor > to + 1) return; // The user has moved elsewhere.
		if (!attempts--) return;
		settled = false;
		if (field) field.focus();
		win.setTimeout(step, 25);
	};
	win.requestAnimationFrame(step);
}

export function convertToEquation(editor: Editor, options: EquationOptions, openPopup: () => void): void {
	const { typed, mode, popup } = options;
	const selected = !typed && editor.somethingSelected();
	const cursor = typed?.from ?? editor.getCursor(selected ? "from" : "head");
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
	focusNewField(editor, from, from + block.lines.join("\n").length);
}

export class EquationSuggest extends EditorSuggest<Entry> {
	constructor(
		app: App,
		private readonly enabled: () => boolean,
		private readonly openPopup: (editor: Editor) => void,
		private readonly openInlinePopup: (editor: Editor, range: EquationRange) => void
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
		const match = matchEquationTrigger(editor.getLine(cursor.line).slice(0, cursor.ch));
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
		return EQUATION_COMMANDS.filter((command) => command.name.startsWith(context.query));
	}

	renderSuggestion(entry: Entry, el: HTMLElement): void {
		el.addClass("mathpad-equation-suggestion");
		el.createSpan({ cls: "mathpad-equation-name", text: `/${entry.name}` });
		el.createSpan({ cls: "mathpad-equation-hint", text: entry.hint });
		if (entry.mode !== "inline") {
			el.createSpan({ cls: "mathpad-equation-popup", text: "↗", attr: { "aria-label": "Open in popup" } });
		}
	}

	selectSuggestion(entry: Entry, evt: MouseEvent | KeyboardEvent): void {
		const context = this.context;
		if (!context) {
			return;
		}
		if (entry.mode === "inline") {
			const { editor, start: from, end: to } = context;
			this.close();
			this.openInlinePopup(editor, { from, to });
			return;
		}
		const popup = !!(evt.target as HTMLElement | null)?.closest?.(".mathpad-equation-popup");
		this.close();
		convertToEquation(
			context.editor,
			{ mode: entry.mode, typed: { from: context.start, to: context.end }, popup },
			() => this.openPopup(context.editor)
		);
	}
}
