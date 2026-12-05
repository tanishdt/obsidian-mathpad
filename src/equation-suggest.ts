import {
	type App,
	type Editor,
	type EditorPosition,
	EditorSuggest,
	type EditorSuggestContext,
	type EditorSuggestTriggerInfo,
	Notice,
	type TFile,
} from "obsidian";
import { buildEquationBlock, EQUATION_COMMANDS, type EquationMode, matchEquationTrigger, paragraphRange, splitPrefix } from "./equation";
import { maskCodeRegions } from "./math-parsing";
import type { MathfieldElement } from "mathlive";

interface Host {
	suggest: EditorSuggest<unknown>;
	context: EditorSuggestContext;
}

type Entry = { own: (typeof EQUATION_COMMANDS)[number] } | { host: Host; item: unknown };

interface SuggestRegistry {
	editorSuggest?: { suggests?: EditorSuggest<unknown>[] };
}

export interface EquationOptions {
	mode: EquationMode;
	/** Range of the typed "/equation", which is removed. */
	typed?: { from: EditorPosition; to: EditorPosition };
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

/** Moves keyboard focus into the visual editor of the new block, if one is shown. */
function focusNewField(editor: Editor, from: number, to: number, attempts = 10): void {
	const view = (editor as unknown as { cm?: { dom: HTMLElement } }).cm;
	if (!view) {
		return;
	}
	const field = Array.from(view.dom.querySelectorAll<HTMLElement>("math-field[data-from]")).find((el) => {
		const at = Number(el.dataset.from);
		return at >= from && at <= to;
	}) as MathfieldElement | undefined;
	if (field && !field.closest(".hidden")) {
		field.focus();
		field.position = field.lastOffset;
	} else if (attempts > 0) {
		view.dom.win.setTimeout(() => focusNewField(editor, from, to, attempts - 1), 30);
	}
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
	private host: Host | null = null;
	private probing = false;

	constructor(
		app: App,
		private readonly enabled: () => boolean,
		private readonly openPopup: (editor: Editor) => void
	) {
		super(app);
	}

	private registry(): EditorSuggest<unknown>[] {
		// Not part of the public API, so it may be missing
		return (this.app.workspace as unknown as SuggestRegistry).editorSuggest?.suggests ?? [];
	}

	/** Puts this menu first so that it can combine itself with other slash menus. */
	prioritise(): void {
		const list = this.registry();
		const at = list.indexOf(this);
		if (at > 0) {
			list.unshift(...list.splice(at, 1));
		}
	}

	onTrigger(cursor: EditorPosition, editor: Editor, file: TFile | null): EditorSuggestTriggerInfo | null {
		if (this.probing || !this.enabled()) {
			return null;
		}
		this.host = null;
		const match = matchEquationTrigger(editor.getLine(cursor.line).slice(0, cursor.ch));
		if (!match || !file) {
			return null;
		}
		const start = { line: cursor.line, ch: match.start };
		if (insideMathOrCode(editor.getRange({ line: 0, ch: 0 }, start))) {
			return null;
		}
		this.host = this.findHost(cursor, editor, file);
		return { start, end: cursor, query: match.query };
	}

	private findHost(cursor: EditorPosition, editor: Editor, file: TFile): Host | null {
		this.probing = true;
		try {
			for (const other of this.registry()) {
				if (other === (this as unknown as EditorSuggest<unknown>)) {
					continue;
				}
				try {
					const info = other.onTrigger(cursor, editor, file);
					if (info) {
						return { suggest: other, context: { ...info, editor, file } };
					}
				} catch (err) {
					console.warn("MathPad: couldn't combine with another menu", err);
				}
			}
			return null;
		} finally {
			this.probing = false;
		}
	}

	async getSuggestions(context: EditorSuggestContext): Promise<Entry[]> {
		const own: Entry[] = EQUATION_COMMANDS.filter((command) => command.name.startsWith(context.query)).map(
			(command) => ({ own: command })
		);
		const host = this.host;
		if (!host) {
			return own;
		}
		try {
			host.suggest.context = host.context;
			const items = await host.suggest.getSuggestions(host.context);
			return own.concat((items ?? []).map((item) => ({ host, item })));
		} catch (err) {
			console.warn("MathPad: the other menu failed to load", err);
			return own;
		}
	}

	renderSuggestion(entry: Entry, el: HTMLElement): void {
		if ("host" in entry) {
			entry.host.suggest.context = entry.host.context;
			entry.host.suggest.renderSuggestion(entry.item, el);
			return;
		}
		el.addClass("mathpad-equation-suggestion");
		el.createSpan({ cls: "mathpad-equation-name", text: `/${entry.own.name}` });
		el.createSpan({ cls: "mathpad-equation-hint", text: entry.own.hint });
		el.createSpan({ cls: "mathpad-equation-popup", text: "↗", attr: { "aria-label": "Open in popup" } });
	}

	selectSuggestion(entry: Entry, evt: MouseEvent | KeyboardEvent): void {
		const context = this.context;
		if (!context) {
			return;
		}
		if ("host" in entry) {
			entry.host.suggest.context = entry.host.context;
			entry.host.suggest.selectSuggestion(entry.item, evt);
		} else {
			const popup = !!(evt.target as HTMLElement | null)?.closest?.(".mathpad-equation-popup");
			convertToEquation(
				context.editor,
				{ mode: entry.own.mode, typed: { from: context.start, to: context.end }, popup },
				() => this.openPopup(context.editor)
			);
		}
		this.close();
	}
}
