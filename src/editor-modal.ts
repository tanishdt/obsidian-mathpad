import type { MathfieldElement } from "mathlive";
import { App, type Editor, type EditorPosition, type KeymapEventHandler, Modal, Platform, Scope, setIcon } from "obsidian";
import {
	closeMathfieldMenu,
	createMathfield,
	hideShownMenu,
	insertIntoMathfield,
	mathfieldTarget,
	moveVirtualKeyboard,
	type FormulaTarget,
} from "./mathfield";
import { findEnclosingMath, parseMathSelection } from "./math-parsing";
import { toMathJaxLatex } from "./mathjax-compat";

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

	constructor(
		app: App,
		private readonly editor: Editor,
		private readonly hooks: EditorModalHooks,
		private readonly inline = false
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

		const target = this.resolveSelectionTarget();
		this.replaceFrom = target.from;
		this.replaceTo = target.to;

		const parsed = parseMathSelection(target.text, this.inline);
		this.resultTemplate = parsed.resultRenderTemplate;
		this.renderedResult = this.resultTemplate(parsed.initialLatex);

		this.mfe = createMathfield({
			initialValue: parsed.initialLatex,
			inline: this.inline,
			id: "mathpad-modal-field",
			onInput: (val) => {
				this.renderedResult = this.resultTemplate(toMathJaxLatex(val));
			},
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
		this.focusWhenShown();
	}

	private focusWhenShown(): void {
		const win = this.contentEl.win;
		const doc = this.contentEl.doc;
		const deadline = Date.now() + 1000;
		const step = () => {
			if (!this.mfe?.isConnected || doc.activeElement === this.mfe) {
				return;
			}
			const active = doc.activeElement;
			if (active && active !== doc.body && !this.modalEl.contains(active)) {
				return;
			}
			this.mfe.focus();
			if (Date.now() < deadline) {
				win.requestAnimationFrame(step);
			}
		};
		step();
	}

	private resolveSelectionTarget(): { text: string; from: EditorPosition; to: EditorPosition } {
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
				this.renderedResult = this.resultTemplate(toMathJaxLatex(val));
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
			this.renderedResult = this.resultTemplate(toMathJaxLatex(mfe.value));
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
		if (this.renderedResult === undefined || !this.replaceFrom || !this.replaceTo) {
			return;
		}
		this.editor.replaceRange(this.renderedResult, this.replaceFrom, this.replaceTo);
		const endOffset = this.editor.posToOffset(this.replaceFrom) + this.renderedResult.length;
		this.editor.setCursor(this.editor.offsetToPos(endOffset));
	}
}
