import { insertPredictedY } from "./predicted-y";
import type { MathfieldElement } from "mathlive";
import { App, type Editor, type EditorPosition, type KeymapEventHandler, Menu, Modal, Platform, Scope, setIcon } from "obsidian";
import { type EquationAlign, readAlignment, withAlignment } from "./equation-align";
import { INLINE_SIZES, inlineSizeChoice, readInlineSize, type InlineSize, withInlineSize } from "./inline-size";
import type { EquationRange } from "./equation-suggest";
import {
	bindCancelShortcuts,
	cancelNotice,
	cancelTerm,
	closeMathfieldMenu,
	createMathfield,
	hideShownMenu,
	insertIntoMathfield,
	mathfieldTarget,
	moveVirtualKeyboard,
	showMenuBelow,
	type FormulaTarget,
} from "./mathfield";
import { findEnclosingMath, parseMathSelection } from "./math-parsing";
import { toMathJaxLatex } from "./mathjax-compat";

export interface WidgetEditorTarget {
	text: string;
	replace: (value: string) => void;
}

export interface EditorModalHooks {
	openDrawPad: (target: FormulaTarget) => void;
	openFormulaLibrary: (insert: (latex: string) => boolean) => void;
	openHelp: () => void;
	openGuide: () => void;
}

export class MathPadEditorModal extends Modal {
	private mfe?: MathfieldElement;
	private renderedResult?: string;
	private resultTemplate: (res: string) => string = (res) => res;
	private replaceFrom?: EditorPosition;
	private replaceTo?: EditorPosition;
	private insertHotkey?: KeymapEventHandler;
	private menuEscape?: Scope;
	private align: EquationAlign = "center";
	private inlineSize: InlineSize = "";
	private originalCommand?: string;

	constructor(
		app: App,
		private readonly editor: Editor | null,
		private readonly hooks: EditorModalHooks,
		private readonly inline = false,
		private readonly commandRange?: EquationRange,
		private readonly widgetTarget?: WidgetEditorTarget
	) {
		super(app);
	}

	onOpen(): void {
		const { contentEl } = this;
		this.initHeader();

		this.insertHotkey = this.scope.register(["Mod"], "Enter", () => {
			this.close();
			return false;
		});

		this.initMathfield(contentEl);

		const menuEscape = new Scope(this.scope);
		menuEscape.register([], "Escape", () => {
			if (hideShownMenu()) {
				return false;
			}
			if (!this.mfe || !closeMathfieldMenu(this.mfe)) {
				this.close();
			}
			return false;
		});
		this.app.keymap.pushScope(menuEscape);
		this.menuEscape = menuEscape;

		const actions = contentEl.createDiv({ cls: "mathpad-modal-actions" });
		this.initTools(actions);
		this.initSubmit(actions);
		this.initFooter(contentEl);
	}

	private initHeader(): void {
		this.setTitle(this.inline ? "Edit inline math" : "Edit math block");
		this.titleEl.addClass("mathpad-modal-title");
		const help = (this.titleEl.parentElement ?? this.titleEl).createDiv({
			cls: "clickable-icon mathpad-modal-help",
			attr: { "aria-label": "Open offline help", role: "button", tabindex: "0" },
		});
		setIcon(help.createSpan({ cls: "mathpad-modal-help-icon" }), "circle-help");
		help.createSpan({ text: "Help" });
		help.addEventListener("click", () => this.hooks.openHelp());
		help.addEventListener("keydown", (event) => {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				this.hooks.openHelp();
			}
		});
	}

	private initMathfield(contentEl: HTMLElement): void {
		const root = contentEl.parentElement?.parentElement;
		root?.addClass("mathpad-modal-root");
		const keyboardHost = createDiv({ cls: "mathpad-virt-keyboard" });
		root?.append(keyboardHost);

		const target = this.widgetTarget ? { text: this.widgetTarget.text, from: undefined, to: undefined }
			: this.commandRange ? { ...this.commandRange, text: "" } : this.resolveSelectionTarget();
		if (this.commandRange && this.editor) {
			this.originalCommand = this.editor.getRange(this.commandRange.from, this.commandRange.to);
		}
		this.replaceFrom = target.from;
		this.replaceTo = target.to;

		const parsed = parseMathSelection(target.text, this.inline);
		this.resultTemplate = (body) => this.widgetTarget && this.inline && !body.trim() ? "$ $" : parsed.resultRenderTemplate(body);
		const sizing = this.inline ? readInlineSize(parsed.initialLatex) : { body: parsed.initialLatex, size: "" as const };
		const initial = this.inline ? { body: sizing.body, align: "center" as EquationAlign } : readAlignment(parsed.initialLatex);
		this.inlineSize = sizing.size;
		this.align = initial.align;
		this.renderedResult = this.resultTemplate(parsed.initialLatex);

		this.mfe = createMathfield({
			initialValue: initial.body,
			inline: this.inline,
			id: "mathpad-modal-field",
			onInput: (val) => this.updateResult(val),
		});
		this.updateInlineSize();
		bindCancelShortcuts(this.mfe, (outcome, bothSides) => {
			cancelNotice(outcome, bothSides);
			if (this.mfe) {
				this.updateResult(this.mfe.value);
			}
		});
		this.mfe.defaultMode = "math";
		this.mfe.addEventListener(
			"keydown",
			(event: KeyboardEvent) => {
				if (event.key !== "Enter" || (!event.ctrlKey && !event.metaKey)) {
					return;
				}
				event.preventDefault();
				event.stopPropagation();
				this.close();
			},
			{ capture: true }
		);

		moveVirtualKeyboard(keyboardHost);
		contentEl.addClass("mathpad-modal-content");
		contentEl.appendChild(this.mfe);
		this.focusWhenShown(true);
	}

	private updateResult(value: string): void {
		const body = toMathJaxLatex(value);
		this.renderedResult = this.resultTemplate(this.inline ? withInlineSize(body, this.inlineSize) : withAlignment(body, this.align));
	}

	private updateInlineSize(): void {
		if (this.inline && this.mfe) this.mfe.style.setProperty("--mathpad-inline-scale", String(inlineSizeChoice(this.inlineSize).scale));
	}

	private focusWhenShown(atEnd = false): void {
		const win = this.contentEl.win;
		const doc = this.contentEl.doc;
		const deadline = Date.now() + 1000;
		const step = () => {
			if (!this.mfe?.isConnected) return;
			if (doc.activeElement === this.mfe) {
				if (atEnd) this.mfe.position = this.mfe.lastOffset;
				return;
			}
			const active = doc.activeElement;
			if (active && active !== doc.body && !this.modalEl.contains(active)) {
				return;
			}
			this.mfe.focus();
			if (doc.activeElement === this.mfe && atEnd) {
				this.mfe.position = this.mfe.lastOffset;
				return;
			}
			if (Date.now() < deadline) {
				win.requestAnimationFrame(step);
			}
		};
		step();
	}

	private resolveSelectionTarget(): { text: string; from: EditorPosition; to: EditorPosition } {
		if (!this.editor) throw new Error("No editor selection is available.");
		const selection = this.editor.getSelection();
		const from = this.editor.getCursor("from");
		const to = this.editor.getCursor("to");
		if (selection.length > 0) {
			return { text: selection, from, to };
		}

		const cursor = this.editor.getCursor();
		const enclosing = findEnclosingMath(this.editor.getValue(), this.editor.posToOffset(cursor));
		if (!enclosing) {
			return { text: "", from, to };
		}
		const rangeFrom = this.editor.offsetToPos(enclosing.from);
		const rangeTo = this.editor.offsetToPos(enclosing.to);
		return {
			text: this.editor.getRange(rangeFrom, rangeTo),
			from: rangeFrom,
			to: rangeTo,
		};
	}

	private initTools(actions: HTMLElement): void {
		const group = actions.createDiv({ cls: "mathpad-modal-tools" });

		const addTool = (label: string, icon: string, onClick: () => void) => {
			const btn = group.createEl("button", { cls: "mathpad-action-btn", attr: { type: "button" } });
			setIcon(btn.createSpan({ cls: "mathpad-btn-icon" }), icon);
			btn.createSpan({ text: label });
			btn.addEventListener("click", onClick);
		};

		addTool("Draw formula", "pencil-line", () => this.openDrawPad());
		addTool("Find formula", "search", () => this.openFormulaLibrary());
		const predictedY = group.createEl("button", {
			cls: "mathpad-action-btn",
			text: "ŷ predicted y",
			attr: { type: "button", "aria-label": "Insert predicted y (y-hat)" },
		});
		predictedY.addEventListener("mousedown", (event) => event.preventDefault());
		predictedY.addEventListener("click", () => {
			if (!this.mfe?.isConnected) return;
			insertPredictedY(this.mfe);
			this.updateResult(this.mfe.value);
		});
		if (this.widgetTarget) addTool("Delete equation", "trash-2", () => { this.renderedResult = ""; this.close(); });
		const crossOut = (bothSides: boolean) => {
			if (!this.mfe) {
				return;
			}
			const outcome = cancelTerm(this.mfe, bothSides);
			cancelNotice(outcome, bothSides);
			this.updateResult(this.mfe.value);
		};
		addTool("Cross out term", "strikethrough", () => crossOut(true));
		if (this.inline) {
			const sizeBtn = group.createEl("button", { cls: "mathpad-action-btn", attr: { type: "button", "aria-label": "Inline equation size" } });
			setIcon(sizeBtn.createSpan({ cls: "mathpad-btn-icon" }), "type");
			const sizeLabel = sizeBtn.createSpan({ text: "Size: " + inlineSizeChoice(this.inlineSize).label });
			sizeBtn.addEventListener("click", () => {
				const menu = new Menu();
				for (const choice of INLINE_SIZES) {
					menu.addItem((item) => item.setTitle(choice.label).setChecked(this.inlineSize === choice.command).onClick(() => {
						this.inlineSize = choice.command;
						sizeLabel.textContent = "Size: " + choice.label;
						this.updateInlineSize();
						if (this.mfe) this.updateResult(this.mfe.value);
						this.focusWhenShown();
					}));
				}
				showMenuBelow(menu, sizeBtn, true);
			});
		} else {
			const alignBtn = group.createEl("button", { cls: "mathpad-action-btn", attr: { type: "button" } });
			setIcon(alignBtn.createSpan({ cls: "mathpad-btn-icon" }), "align-center");
			alignBtn.createSpan({ text: "Align" });
			alignBtn.addEventListener("click", () => {
				const menu = new Menu();
				const choices: Array<[EquationAlign, string, string]> = [
					["left", "Align left", "align-left"],
					["center", "Center", "align-center"],
					["right", "Align right", "align-right"],
				];
				for (const [value, label, icon] of choices) {
					menu.addItem((item) =>
						item
							.setTitle(label)
							.setIcon(icon)
							.setChecked(this.align === value)
							.onClick(() => {
								this.align = value;
								if (this.mfe) {
									this.updateResult(this.mfe.value);
								}
								this.focusWhenShown();
							})
					);
				}
				showMenuBelow(menu, alignBtn, true);
			});
		}
	}

	private initSubmit(actions: HTMLElement): void {
		const submit = actions.createEl("button", {
			cls: "mathpad-action-btn mod-cta",
			attr: { type: "button" },
		});
		submit.createSpan({ text: "Insert" });
		if (!Platform.isMobile) {
			submit.createEl("kbd", {
				cls: "mathpad-btn-hint",
				text: Platform.isMacOS ? "⌘ Enter" : "Ctrl+Enter",
			});
		}
		submit.addEventListener("click", () => this.close());
	}

	private initFooter(contentEl: HTMLElement): void {
		const footer = contentEl.createDiv({ cls: "mathpad-modal-footer" });
		footer.createSpan({ text: "100% local · Free forever · No account needed" });

		const links = footer.createDiv({ cls: "mathpad-modal-links" });
		const guide = links.createEl("a", { cls: "mathpad-modal-link", href: "#" });
		setIcon(guide.createSpan({ cls: "mathpad-btn-icon" }), "compass");
		guide.createSpan({ text: "What MathPad can do" });
		guide.addEventListener("click", (event) => {
			event.preventDefault();
			this.hooks.openGuide();
		});
	}

	private openDrawPad(): void {
		if (!this.mfe) return;
		const mfe = this.mfe;
		const target = mathfieldTarget({
			mathfield: mfe,
			onValueChange: (val) => {
				this.updateResult(val);
				this.focusWhenShown();
			},
		});
		this.hooks.openDrawPad({
			...target,
			closedMessage: "The editor window was closed before inserting.",
		});
	}

	private openFormulaLibrary(): void {
		const mfe = this.mfe;
		if (!mfe) return;
		this.hooks.openFormulaLibrary((latex) => {
			if (!mfe.isConnected) {
				return false;
			}
			insertIntoMathfield(mfe, latex);
			this.updateResult(mfe.value);
			this.focusWhenShown();
			return true;
		});
	}

	onClose(): void {
		if (this.mfe) {
			closeMathfieldMenu(this.mfe);
		}
		if (this.menuEscape) {
			this.app.keymap.popScope(this.menuEscape);
			this.menuEscape = undefined;
		}
		moveVirtualKeyboard(this.contentEl.doc.body);
		if (this.insertHotkey) {
			this.scope.unregister(this.insertHotkey);
			this.insertHotkey = undefined;
		}
		if (this.widgetTarget && this.renderedResult !== undefined) { this.widgetTarget.replace(this.renderedResult); return; }
		if (!this.editor || this.renderedResult === undefined || !this.replaceFrom || !this.replaceTo) {
			return;
		}
		if (this.commandRange && (!this.renderedResult || this.editor.getRange(this.replaceFrom, this.replaceTo) !== this.originalCommand)) {
			return;
		}
		this.editor.replaceRange(this.renderedResult, this.replaceFrom, this.replaceTo);
		const endOffset = this.editor.posToOffset(this.replaceFrom) + this.renderedResult.length;
		this.editor.setCursor(this.editor.offsetToPos(endOffset));
	}
}
