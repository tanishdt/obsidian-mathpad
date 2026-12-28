import { insertPredictedY } from "./predicted-y";
import { observeMathfieldValue } from "./mathfield-value";
import type { Text } from "@codemirror/state";
import {
	EditorSelection,
	EditorState,
	type Extension,
	Prec,
	RangeSetBuilder,
	StateField,
	Transaction,
} from "@codemirror/state";
import {
	Decoration,
	type DecorationSet,
	EditorView,
	keymap,
	type KeyBinding,
	WidgetType,
} from "@codemirror/view";
import type { MathfieldElement } from "mathlive";
import { Menu, setIcon } from "obsidian";
import { type EquationAlign, readAlignment, withAlignment } from "./equation-align";
import { INLINE_SIZES, inlineSizeChoice, readInlineSize, type InlineSize, withInlineSize } from "./inline-size";
import { collectMathRanges, mathWidgetRange, type MathRange } from "./math-parsing";
import { toMathJaxLatex } from "./mathjax-compat";

export { collectMathRanges, maskCodeRegions } from "./math-parsing";
import {
	bindCancelShortcuts,
	cancelNotice,
	cancelTerm,
	createMathfield,
	type FormulaTarget,
	insertIntoMathfield,
	mathfieldTarget,
	moveVirtualKeyboard,
	showMenuBelow,
} from "./mathfield";
import type { MathPadSettings } from "./settings";

interface WidgetSpan {
	from: number;
	to: number;
}

interface MathFieldEntry {
	mfe: HTMLElement;
	from: number;
	to: number;
	isInline: boolean;
}

export interface InlineEditorHooks {
	getSettings: () => MathPadSettings;
	openEditorWindow: (view: EditorView, range: { from: number; to: number; text: string }, inline: boolean) => void;
	openDrawPad: (target: FormulaTarget) => void;
	openFormulaLibrary: (insert: (latex: string) => boolean) => void;
	openHelp: () => void;
	formulaFocused: () => void;
	showsRawLatex: () => boolean;
}

const ALIGN_CHOICES: Array<{ value: EquationAlign; label: string; icon: string }> = [
	{ value: "left", label: "Align left", icon: "align-left" },
	{ value: "center", label: "Center", icon: "align-center" },
	{ value: "right", label: "Align right", icon: "align-right" },
];

function alignIcon(align: EquationAlign): string {
	return ALIGN_CHOICES.find((choice) => choice.value === align)?.icon ?? "align-center";
}

class MathPadInlineWidget extends WidgetType {
	/** The formula as shown in the editor, without the alignment comment. */
	private body: string;
	private align: EquationAlign;
	private size: InlineSize;

	constructor(
		private readonly span: WidgetSpan,
		private equation: string,
		private readonly isInline: boolean,
		private readonly hooks: InlineEditorHooks,
		private readonly selected = false
	) {
		super();
		const sizing = isInline ? readInlineSize(equation) : { body: equation, size: "" as const };
		this.size = sizing.size;
		const parsed = isInline ? { body: sizing.body, align: "center" as EquationAlign } : readAlignment(equation);
		this.body = parsed.body;
		this.align = parsed.align;
	}

	eq(other: MathPadInlineWidget): boolean {
		return (
			other instanceof MathPadInlineWidget &&
			other.span.from === this.span.from &&
			other.span.to === this.span.to &&
			other.equation === this.equation &&
			other.isInline === this.isInline &&
			other.selected === this.selected
		);
	}

	ignoreEvent(): boolean {
		return true;
	}

	toDOM(view: EditorView): HTMLElement {
		const wrapper = createDiv();
		const mfe = createMathfield({
			initialValue: this.body,
			inline: this.isInline,
		});

		wrapper.appendChild(mfe);
		wrapper.addClass("mathpad-cm-wrapper", "cm-line");
		mfe.addClass("mathpad-cm-field");
		mfe.defaultMode = this.isInline ? "inline-math" : "math";
		mfe.dataset.from = `${this.span.from}`;
		mfe.dataset.to = `${this.span.to}`;
		this.applyInlineSize(mfe);
		mfe.dataset.initialValue = this.body;

		this.applyVisibilityClasses(wrapper);
		this.bindEvents(wrapper, mfe, view);

		return wrapper;
	}

	updateDOM(dom: HTMLElement): boolean {
		const wrapper = dom as HTMLDivElement;
		const mfe = wrapper.getElementsByTagName("math-field")[0] as MathfieldElement | undefined;
		if (!mfe) {
			return false;
		}

		this.applyVisibilityClasses(wrapper);
		mfe.defaultMode = this.isInline ? "inline-math" : "math";
		mfe.dataset.from = `${this.span.from}`;
		mfe.dataset.to = `${this.span.to}`;
		this.applyInlineSize(mfe);

		const activeEl = wrapper.doc.activeElement;
		const focused = activeEl === mfe || (activeEl instanceof Node && mfe.contains(activeEl));

		const alignButton = wrapper.querySelector<HTMLElement>(".mathpad-widget-align-button");
		if (alignButton && alignButton.dataset.align !== this.align) {
			alignButton.dataset.align = this.align;
			setIcon(alignButton, alignIcon(this.align));
		}

		if (!focused && mfe.value !== this.body) {
			mfe.value = this.body;
			mfe.dataset.initialValue = this.body;
			mfe.dataset.hasUnsavedChanges = "false";
		}

		return true;
	}

	private applyInlineSize(mfe: MathfieldElement): void {
		if (!this.isInline) return;
		const choice = inlineSizeChoice(this.size);
		mfe.dataset.mathpadInlineSize = choice.command;
		mfe.style.setProperty("--mathpad-inline-scale", String(choice.scale));
		const button = mfe.parentElement?.querySelector(".mathpad-widget-size-button");
		button?.setAttribute("aria-label", "Inline equation size: " + choice.label);
	}

	private applyVisibilityClasses(wrapper: HTMLDivElement): void {
		const settings = this.hooks.getSettings();
		wrapper.toggleClass("is-selected", this.selected);
		wrapper.toggleClass("mathpad-align-left", !this.isInline && this.align === "left");
		wrapper.toggleClass("mathpad-align-right", !this.isInline && this.align === "right");

		if (!settings.enableInlineEditorMode) {
			wrapper.addClass("hidden");
			return;
		}
		wrapper.removeClass("hidden");
		if (this.isInline) {
			wrapper.addClass("inline");
			wrapper.toggleClass("hidden", !settings.enableInlineMathWidgets);
		} else {
			wrapper.removeClass("inline");
			wrapper.toggleClass("hidden", !settings.enableBlockMathWidgets);
		}
	}

	private bindEvents(wrapper: HTMLDivElement, mfe: MathfieldElement, view: EditorView): void {
		const dispatchChange = (rawLatex: string) => {
			const body = toMathJaxLatex(rawLatex);
			const nextLatex = this.isInline ? withInlineSize(body.trim() ? body : " ", inlineSizeChoice(mfe.dataset.mathpadInlineSize).command) : withAlignment(body, this.align);
			const from = Number.parseInt(mfe.dataset.from ?? "", 10);
			const to = Number.parseInt(mfe.dataset.to ?? "", 10);
			if (!mfe.isConnected || view.state.readOnly || !mathWidgetRange(view.state.doc.toString(), from, to, this.isInline)) return;
			view.dispatch({
				changes: { from, to, insert: nextLatex },
			});
			this.equation = nextLatex;
			this.body = body;
			mfe.dataset.to = `${from + nextLatex.length}`;
			mfe.dataset.initialValue = body;
			mfe.dataset.hasUnsavedChanges = "false";
		};

		const refocus = () => {
			wrapper.win.setTimeout(() => {
				try {
					mfe.focus();
					mfe.position = mfe.lastOffset;
				} catch {
					// Ignore if detached during re-render.
				}
			}, 0);
		};

		const drawTarget = mathfieldTarget({
			mathfield: mfe,
			onValueChange: (val) => {
				dispatchChange(val);
				refocus();
			},
		});

		const buttons = wrapper.createDiv({ cls: "mathpad-widget-buttons" });
		buttons.addEventListener("focusin", (event) => {
			buttons.toggleClass("mathpad-keyboard-focus", (event.target as HTMLElement).matches(":focus-visible"));
		});
		buttons.addEventListener("focusout", () => buttons.removeClass("mathpad-keyboard-focus"));

		const addButton = (cls: string, icon: string, label: string, onClick: (event: MouseEvent) => void) => {
			const btn = buttons.createEl("button", {
				cls: `mathpad-widget-button ${cls} clickable-icon`,
				attr: { type: "button", "aria-label": label },
			});
			setIcon(btn, icon);
			btn.addEventListener("mousedown", (event) => event.preventDefault());
			btn.addEventListener("click", (event) => {
				event.preventDefault();
				event.stopPropagation();
				onClick(event);
			});
			return btn;
		};

		addButton("mathpad-widget-draw-button", "pencil-line", "Draw formula", () => {
			this.hooks.openDrawPad(drawTarget);
		});
		addButton("mathpad-widget-search-button", "search", "Find a formula", () => {
			this.hooks.openFormulaLibrary((latex) => {
				if (!mfe.isConnected) {
					return false;
				}
				insertIntoMathfield(mfe, latex);
				dispatchChange(mfe.value);
				refocus();
				return true;
			});
		});
		const predictedY = buttons.createEl("button", {
			cls: "mathpad-widget-button clickable-icon",
			text: "ŷ",
			attr: { type: "button", "aria-label": "Insert predicted y (y-hat)", title: "Insert predicted y (y-hat)" },
		});
		predictedY.addEventListener("mousedown", (event) => event.preventDefault());
		predictedY.addEventListener("click", (event) => {
			event.preventDefault();
			event.stopPropagation();
			if (!mfe.isConnected || view.state.readOnly) return;
			insertPredictedY(mfe);
			dispatchChange(mfe.value);
		});
		const crossOut = (bothSides: boolean) => {
			const outcome = cancelTerm(mfe, bothSides);
			cancelNotice(outcome, bothSides);
			if (outcome !== "none") {
				dispatchChange(mfe.value);
				refocus();
			}
		};
		addButton(
			"mathpad-widget-cancel-button",
			"strikethrough",
			"Cross out the selected term, and the same term on the other side of =. Shift-click: only this term",
			(event) => crossOut(!event.shiftKey)
		);
		bindCancelShortcuts(mfe, (outcome, bothSides) => {
			cancelNotice(outcome, bothSides);
			if (outcome !== "none") {
				dispatchChange(mfe.value);
				refocus();
			}
		});
		if (this.isInline) {
			const sizeButton = addButton("mathpad-widget-size-button", "type", "Inline equation size: " + inlineSizeChoice(this.size).label, () => {
				const menu = new Menu();
				for (const choice of INLINE_SIZES) {
					menu.addItem((item) => item.setTitle(choice.label)
						.setChecked(inlineSizeChoice(mfe.dataset.mathpadInlineSize).command === choice.command)
						.onClick(() => {
							if (!mfe.isConnected || view.state.readOnly) return;
							this.size = choice.command;
							this.applyInlineSize(mfe);
							dispatchChange(mfe.value);
							refocus();
						}));
				}
				showMenuBelow(menu, sizeButton, true);
			});
		} else {
			const alignButton = addButton(
				"mathpad-widget-align-button",
				alignIcon(this.align),
				"Align equation: left, center or right",
				() => {
					const menu = new Menu();
					for (const choice of ALIGN_CHOICES) {
						menu.addItem((item) =>
							item
								.setTitle(choice.label)
								.setIcon(choice.icon)
								.setChecked(this.align === choice.value)
								.onClick(() => {
									this.align = choice.value;
									dispatchChange(mfe.value);
									refocus();
								})
						);
					}
					showMenuBelow(menu, alignButton, true);
				}
			);
			alignButton.dataset.align = this.align;
		}
		const currentRange = () => mathWidgetRange(
			view.state.doc.toString(), Number(mfe.dataset.from), Number(mfe.dataset.to), this.isInline,
		);
		addButton("mathpad-widget-expand-button", "maximize-2", "Expand editor", () => {
			if (mfe.dataset.hasUnsavedChanges === "true") dispatchChange(mfe.value);
			const range = currentRange();
			if (range) this.hooks.openEditorWindow(view, range, this.isInline);
		});
		addButton("mathpad-widget-delete-button", "trash-2", "Delete equation", () => {
			const range = currentRange();
			if (!range || view.state.readOnly) return;
			mfe.dataset.hasUnsavedChanges = "false";
			view.dispatch({ changes: { from: range.from, to: range.to, insert: "" }, selection: EditorSelection.cursor(range.from) });
			view.focus();
		});
		addButton("mathpad-widget-help-button", "circle-help", "Help: how to type math", () => {
			this.hooks.openHelp();
		});

		const sync = (value: string) => {
			if (toMathJaxLatex(value) === this.body) return;
			if (this.hooks.getSettings().immediateInlineUpdate) dispatchChange(value);
			else mfe.dataset.hasUnsavedChanges = "true";
		};
		observeMathfieldValue(mfe, sync);
		if (!this.hooks.getSettings().immediateInlineUpdate) {
			mfe.addEventListener("blur", () => {
				queueMicrotask(() => {
					if (mfe.matches(":focus-within") || mfe.mode === "latex") return;
					// The native command may have committed during blur without an input event.
					if (toMathJaxLatex(mfe.value) !== this.body) dispatchChange(mfe.value);
					mfe.dataset.hasUnsavedChanges = "false";
				});
			});
		}

		mfe.addEventListener("keydown", (event: KeyboardEvent) => {
			if (event.key !== "Escape" || event.defaultPrevented || mfe.mode === "latex") {
				return;
			}
			mfe.value = mfe.dataset.initialValue ?? "";
			mfe.dataset.hasUnsavedChanges = "false";
			mfe.blur();
			event.preventDefault();
			event.stopPropagation();
		});

		mfe.addEventListener("focus", () => {
			wrapper.addClass("mathpad-editing");
			this.hooks.formulaFocused();
			moveVirtualKeyboard(mfe.doc.body);
			if (!this.hooks.getSettings().editOnlyAtCursor) {
				setEditingBodyClass(mfe.doc, this.isInline, true);
			}
		});

		mfe.addEventListener("blur", () => {
			wrapper.win.setTimeout(() => {
				if (mfe.doc.activeElement !== mfe) {
					wrapper.removeClass("mathpad-editing");
				}
			}, 300);
			wrapper.win.setTimeout(() => {
				if (!isFocusInMathField(mfe.doc)) {
					setEditingBodyClass(mfe.doc, true, false);
					setEditingBodyClass(mfe.doc, false, false);
				}
			}, 0);
		});

		const exitToEditor = (cursorPos: number) => {
			const len = view.state.doc.length;
			if (cursorPos < 0 || cursorPos > len) {
				return;
			}
			view.dispatch({ selection: EditorSelection.single(cursorPos) });
			view.focus();
		};

		wrapper.addEventListener(
			"keydown",
			(event: KeyboardEvent) => {
				const settings = this.hooks.getSettings();
				const activeEl = wrapper.doc.activeElement;
				const focused = activeEl === mfe || (activeEl instanceof Node && mfe.contains(activeEl));
				if (!focused || !settings.arrowKeyNavigation || mfe.mode === "latex") {
					return;
				}

				const from = Number.parseInt(mfe.dataset.from ?? `${this.span.from}`, 10);
				const to = Number.parseInt(mfe.dataset.to ?? `${this.span.to}`, 10);
				const docLen = view.state.doc.length;
				const posBefore = this.isInline ? from - 1 : Math.max(0, from - 3);
				const posAfter = this.isInline ? to + 1 : Math.min(docLen, to + 3);
				const atStart = mfe.position === 0;
				const atEnd = mfe.position === mfe.lastOffset;

				if (event.key === "ArrowLeft" && atStart) {
					event.preventDefault();
					event.stopPropagation();
					exitToEditor(posBefore);
					return;
				}
				if (event.key === "ArrowRight" && atEnd) {
					event.preventDefault();
					event.stopPropagation();
					exitToEditor(posAfter);
					return;
				}

				const info = mfe.getElementInfo?.(mfe.position);
				const atOutermost = info?.depth === 0;
				if (event.key === "ArrowUp" && atOutermost) {
					event.preventDefault();
					event.stopPropagation();
					exitToEditor(posBefore);
					return;
				}
				if (event.key === "ArrowDown" && atOutermost) {
					event.preventDefault();
					event.stopPropagation();
					exitToEditor(posAfter);
				}
			},
			true
		);
	}
}

function isFocusInMathField(doc: Document): boolean {
	const active = doc.activeElement as HTMLElement | null;
	if (active?.closest?.("math-field")) {
		return true;
	}
	if (active?.getRootNode() instanceof ShadowRoot) {
		const host = (active.getRootNode() as ShadowRoot).host;
		if (host?.tagName === "MATH-FIELD") {
			return true;
		}
	}
	return false;
}

function setEditingBodyClass(doc: Document, isInline: boolean, isEditing: boolean): void {
	doc.body.toggleClass(isInline ? "mathpad-editing-inline" : "mathpad-editing-block", isEditing);
}

function getMathFieldEntries(view: EditorView): MathFieldEntry[] {
	const entries: MathFieldEntry[] = [];
	for (const mfe of Array.from(view.dom.querySelectorAll("math-field[data-from][data-to]"))) {
		const from = Number.parseInt(mfe.getAttribute("data-from") ?? "", 10);
		const to = Number.parseInt(mfe.getAttribute("data-to") ?? "", 10);
		if (Number.isNaN(from) || Number.isNaN(to)) {
			continue;
		}
		const wrapper = mfe.closest(".mathpad-cm-wrapper");
		const isInline = wrapper?.classList.contains("inline") ?? false;
		entries.push({ mfe: mfe as HTMLElement, from, to, isInline });
	}
	return entries;
}

function focusMathfield(entry: MathFieldEntry, atStart: boolean): void {
	const mfe = entry.mfe as MathfieldElement;
	const win = mfe.win;
	const applyFocus = () => {
		if (!entry.mfe.isConnected) {
			return;
		}
		try {
			mfe.focus();
			mfe.position = atStart ? 0 : mfe.lastOffset;
		} catch {
			win.setTimeout(() => {
				if (!entry.mfe.isConnected) {
					return;
				}
				mfe.focus();
				mfe.position = atStart ? 0 : mfe.lastOffset;
			}, 0);
		}
	};
	win.requestAnimationFrame(applyFocus);
}

function tryEnterMathfield(
	view: EditorView,
	match: (entry: MathFieldEntry, head: number, doc: Text) => boolean,
	atStart: boolean
): boolean {
	if (isFocusInMathField(view.dom.doc)) {
		return false;
	}
	const head = view.state.selection.main.head;
	const doc = view.state.doc;
	for (const entry of getMathFieldEntries(view)) {
		if (!match(entry, head, doc)) {
			continue;
		}
		focusMathfield(entry, atStart);
		return true;
	}
	return false;
}

function arrowEnterBinding(
	key: string,
	match: (entry: MathFieldEntry, head: number, doc: Text) => boolean,
	atStart: boolean,
	getSettings: () => MathPadSettings
): KeyBinding {
	return {
		key,
		run: (view) =>
			!getSettings().arrowKeyNavigation || !view.state.selection.main.empty
				? false
				: tryEnterMathfield(view, match, atStart),
	};
}

function edgesOf(entry: MathFieldEntry) {
	return entry.isInline
		? { before: entry.from - 1, after: entry.to + 1 }
		: { before: entry.from - 3, after: entry.to + 3 };
}

function enterMathPadOnArrow(getSettings: () => MathPadSettings): Extension {
	const enterAtEdge = (key: string, edge: "before" | "after"): KeyBinding =>
		arrowEnterBinding(
			key,
			(entry, head) => head === edgesOf(entry)[edge],
			edge === "before",
			getSettings
		);

	const enterBlockAdjacent = (key: string, below: boolean): KeyBinding =>
		arrowEnterBinding(
			key,
			(entry, head, doc) => {
				if (entry.isInline) {
					return false;
				}
				const line = doc.lineAt(head).number;
				return below
					? doc.lineAt(Math.max(0, entry.from - 2)).number === line + 1
					: doc.lineAt(Math.min(doc.length, entry.to + 2)).number === line - 1;
			},
			below,
			getSettings
		);

	return Prec.highest(
		keymap.of([
			enterAtEdge("ArrowRight", "before"),
			enterAtEdge("Delete", "before"),
			enterAtEdge("ArrowLeft", "after"),
			enterAtEdge("Backspace", "after"),
			enterBlockAdjacent("ArrowDown", true),
			enterBlockAdjacent("ArrowUp", false),
		])
	);
}

function sourceRange(range: MathRange, doc: Text): { from: number; to: number } | null {
	if (range.isInline) {
		return { from: range.from - 1, to: range.to + 1 };
	}
	const from = range.from - 2;
	const to = range.to + 2;
	if (doc.lineAt(from).from !== from || doc.lineAt(to).to !== to) {
		return null;
	}
	return { from, to };
}

function hasCursorNear(state: EditorState, range: MathRange): boolean {
	const pad = range.isInline ? 1 : 3;
	return state.selection.ranges.some(
		(sel) => sel.head >= range.from - pad && sel.head <= range.to + pad
	);
}

function buildDecorations(state: EditorState, hooks: InlineEditorHooks): DecorationSet {
	const builder = new RangeSetBuilder<Decoration>();
	const settings = hooks.getSettings();
	if (!settings.enableInlineEditorMode || hooks.showsRawLatex()) {
		return builder.finish();
	}

	for (const range of collectMathRanges(state.doc.toString())) {
		if (!(range.isInline ? settings.enableInlineMathWidgets : settings.enableBlockMathWidgets)) {
			continue;
		}
		if (settings.editOnlyAtCursor && !hasCursorNear(state, range)) {
			continue;
		}
		const equation = state.sliceDoc(range.from, range.to);
		const src = sourceRange(range, state.doc);
		const selected =
			src !== null &&
			state.selection.ranges.some((sel) => !sel.empty && sel.from <= src.from && sel.to >= src.to);
		const widget = new MathPadInlineWidget(
			{ from: range.from, to: range.to },
			equation,
			range.isInline,
			hooks,
			selected
		);

		if (src) {
			builder.add(src.from, src.to, Decoration.replace({ widget, block: !range.isInline }));
			continue;
		}

		const anchor = Math.min(state.doc.length, range.to + 2);
		builder.add(anchor, anchor, Decoration.widget({ widget, block: true, side: 1 }));
	}

	return builder.finish();
}

export function createInlineMathExtension(hooks: InlineEditorHooks): Extension {
	return StateField.define<DecorationSet>({
		create(state) {
			return buildDecorations(state, hooks);
		},
		update(_oldState: DecorationSet, transaction: Transaction): DecorationSet {
			return buildDecorations(transaction.state, hooks);
		},
		provide(field) {
			return [
				Prec.highest(EditorView.decorations.from(field)),
				EditorView.atomicRanges.of((view) => view.state.field(field)),
				keepSelectionOutsideFormulas(field),
				enterMathPadOnArrow(hooks.getSettings),
			];
		},
	});
}

interface FormulaSpan {
	from: number;
	to: number;
	before: number;
	after: number;
	isInline: boolean;
}

function formulaSpans(state: EditorState, decorations: DecorationSet): FormulaSpan[] {
	const spans: FormulaSpan[] = [];
	const len = state.doc.length;
	for (let cursor = decorations.iter(); cursor.value; cursor.next()) {
		if (cursor.from === cursor.to) {
			continue;
		}
		const isInline = !(cursor.value.spec as { block?: boolean }).block;
		spans.push({
			from: cursor.from,
			to: cursor.to,
			before: isInline || cursor.from === 0 ? cursor.from : cursor.from - 1,
			after: isInline || cursor.to === len ? cursor.to : cursor.to + 1,
			isInline,
		});
	}
	return spans;
}

function snapOutOf(spans: FormulaSpan[], position: number, forward: boolean): number {
	for (const span of spans) {
		if (position > span.before && position < span.after) {
			return forward ? span.after : span.before;
		}
	}
	return position;
}

function keepSelectionOutsideFormulas(field: StateField<DecorationSet>): Extension {
	return EditorState.transactionFilter.of((tr) => {
		const decorations = tr.startState.field(field, false);
		if (!decorations || decorations.size === 0) {
			return tr;
		}

		if (!tr.docChanged) {
			if (!tr.selection || !tr.isUserEvent("select")) {
				return tr;
			}
			const spans = formulaSpans(tr.startState, decorations);
			const old = tr.startState.selection;
			let moved = false;
			const ranges = tr.selection.ranges.map((range, idx) => {
				const prev = old.ranges[idx] ?? old.main;
				const forward = range.head >= prev.head;
				const head = snapOutOf(spans, range.head, forward);
				const anchor = range.empty ? head : snapOutOf(spans, range.anchor, range.anchor > range.head);
				if (head === range.head && anchor === range.anchor) {
					return range;
				}
				moved = true;
				return EditorSelection.range(anchor, head);
			});
			if (!moved) {
				return tr;
			}
			return [tr, { selection: EditorSelection.create(ranges, tr.selection.mainIndex), sequential: true }];
		}

		const selection = tr.startState.selection;
		if (
			selection.ranges.length !== 1 ||
			selection.main.empty ||
			!(tr.isUserEvent("delete") || tr.isUserEvent("input"))
		) {
			return tr;
		}
		const { from, to } = selection.main;
		const block = formulaSpans(tr.startState, decorations).find(
			(span) => !span.isInline && span.before === from && span.before < span.from && span.to < to
		);
		if (!block) {
			return tr;
		}
		let inserted = "";
		let matches = true;
		tr.changes.iterChanges((fromA, toA, _fromB, _toB, text) => {
			if (fromA !== from || toA !== to) {
				matches = false;
			}
			inserted = text.toString();
		});
		if (!matches) {
			return tr;
		}
		return {
			changes: { from: block.from, to, insert: inserted },
			selection: EditorSelection.cursor(block.from + inserted.length),
			userEvent: tr.annotation(Transaction.userEvent),
			scrollIntoView: true,
		};
	});
}
