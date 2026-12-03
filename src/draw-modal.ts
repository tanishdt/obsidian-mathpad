import type { MathfieldElement } from "mathlive";
import { App, Modal, Notice, setIcon } from "obsidian";
import {
	type Point,
	type RecognizedToken,
	type Stroke,
	rebuildLatexFromTokens,
	recognizeStrokes,
} from "./handwriting";
import { createMathfield, type FormulaTarget } from "./mathfield";
import { toMathJaxLatex } from "./mathjax-compat";
import type { MathPadSettings } from "./settings";
import { textToLatex } from "./text-to-latex";

export interface DrawModalOptions {
	settings: MathPadSettings;
	target: FormulaTarget;
	fallback?: () => FormulaTarget | null;
	onSettingsChange?: () => void;
	/** Start with the cursor in the type-it box instead of the drawing pad. */
	focusText?: boolean;
}

const AUTO_RECOGNIZE_DELAY_MS = 450;

export class DrawModal extends Modal {
	private strokes: Stroke[] = [];
	private redoStack: Stroke[] = [];
	private currentStroke: Stroke | null = null;
	private tokens: RecognizedToken[] = [];
	private padEl?: HTMLCanvasElement;
	private mathfield?: MathfieldElement;
	private statusEl?: HTMLElement;
	private chipsEl?: HTMLElement;
	private altMenuEl?: HTMLElement;
	private insertBtn?: HTMLButtonElement;
	private undoBtn?: HTMLButtonElement;
	private redoBtn?: HTMLButtonElement;
	private guideBtn?: HTMLButtonElement;
	private textInput?: HTMLInputElement;
	private textDrivesField = false;
	private timer: number | null = null;
	private activeTokenId: string | null = null;
	private readonly onResize = () => this.redraw();

	constructor(app: App, private readonly options: DrawModalOptions) {
		super(app);
	}

	onOpen(): void {
		this.setTitle("Type or draw formula");
		this.modalEl.addClass("mathpad-draw-modal");
		const { contentEl } = this;

		this.initTextRow(contentEl);

		const drawLabel = contentEl.createDiv({ cls: "mathpad-section-label" });
		setIcon(drawLabel.createSpan({ cls: "mathpad-btn-icon" }), "pencil-line");
		drawLabel.createSpan({ text: "Or draw it" });

		const toolbar = contentEl.createDiv({ cls: "mathpad-draw-toolbar" });
		const makeToolBtn = (label: string, icon: string, onClick: () => void) => {
			const btn = toolbar.createEl("button", { cls: "mathpad-tool-btn", attr: { type: "button" } });
			setIcon(btn.createSpan({ cls: "mathpad-btn-icon" }), icon);
			btn.createSpan({ text: label });
			btn.addEventListener("click", onClick);
			return btn;
		};

		this.undoBtn = makeToolBtn("Undo", "undo-2", () => this.undo());
		this.redoBtn = makeToolBtn("Redo", "redo-2", () => this.redo());
		makeToolBtn("Clear", "eraser", () => this.clear());
		this.guideBtn = makeToolBtn("Guidelines", "grid-3x3", () => this.toggleGuidelines());
		this.guideBtn.toggleClass("is-active", this.options.settings.drawShowGuideLines);

		const spacer = toolbar.createDiv({ cls: "mathpad-draw-spacer" });
		spacer.setAttr("aria-hidden", "true");
		makeToolBtn("Recognize", "wand-2", () => this.runRecognition(true));

		this.padEl = contentEl.createEl("canvas", {
			cls: "mathpad-draw-pad",
			attr: { "aria-label": "Formula drawing pad" },
		});
		this.padEl.addEventListener("pointerdown", (e) => this.onPointerDown(e));
		this.padEl.addEventListener("pointermove", (e) => this.onPointerMove(e));
		this.padEl.addEventListener("pointerup", () => this.onPointerUp());
		this.padEl.addEventListener("pointercancel", () => this.onPointerUp());

		this.chipsEl = contentEl.createDiv({ cls: "mathpad-draw-tokens" });
		this.altMenuEl = contentEl.createDiv({ cls: "mathpad-draw-alternatives hidden" });

		const preview = contentEl.createDiv({ cls: "mathpad-draw-preview" });
		this.mathfield = createMathfield({
			initialValue: "",
			inline: false,
			onInput: () => this.updateButtons(),
		});
		this.mathfield.addClass("mathpad-draw-field");
		preview.appendChild(this.mathfield);

		this.statusEl = contentEl.createDiv({
			cls: "mathpad-draw-hint",
			text: "Draw with your mouse, trackpad, or stylus. Everything runs locally on your device.",
		});

		const actions = contentEl.createDiv({ cls: "mathpad-draw-actions" });
		const cancelBtn = actions.createEl("button", { text: "Cancel", attr: { type: "button" } });
		cancelBtn.addEventListener("click", () => this.close());

		this.insertBtn = actions.createEl("button", { cls: "mod-cta", attr: { type: "button" } });
		setIcon(this.insertBtn.createSpan({ cls: "mathpad-btn-icon" }), "corner-down-left");
		this.insertBtn.createSpan({ text: "Insert formula" });
		this.insertBtn.addEventListener("click", () => this.insert());

		this.scope.register(["Mod"], "Enter", () => {
			this.insert();
			return false;
		});
		this.scope.register(["Mod"], "z", () => {
			this.undo();
			return false;
		});
		this.scope.register(["Mod", "Shift"], "z", () => {
			this.redo();
			return false;
		});

		contentEl.win.addEventListener("resize", this.onResize);
		contentEl.win.requestAnimationFrame(() => this.redraw());
		if (this.options.focusText) {
			contentEl.win.setTimeout(() => this.textInput?.focus(), 50);
		}
		this.updateButtons();
	}

	private initTextRow(contentEl: HTMLElement): void {
		const section = contentEl.createDiv({ cls: "mathpad-text-section" });
		const label = section.createDiv({ cls: "mathpad-section-label" });
		setIcon(label.createSpan({ cls: "mathpad-btn-icon" }), "keyboard");
		label.createSpan({ text: "Type it" });
		label.createSpan({ cls: "mathpad-section-sub", text: "plain text becomes a formula as you type" });
		const row = section.createDiv({ cls: "mathpad-text-row" });
		const input = row.createEl("input", {
			cls: "mathpad-text-input",
			attr: {
				type: "text",
				placeholder: "Try: change in y / change in x, or (a+b)/(c+d), or x^2 + sqrt(x+1)",
				"aria-label": "Type a formula as plain text",
				spellcheck: "false",
				autocomplete: "off",
			},
		});
		this.textInput = input;
		input.addEventListener("input", () => this.applyTypedText());
		input.addEventListener("keydown", (event) => {
			if (event.key === "Enter" && !event.isComposing) {
				event.preventDefault();
				this.insert();
			}
		});
	}

	private applyTypedText(): void {
		const text = this.textInput?.value ?? "";
		if (!this.mathfield) {
			return;
		}
		if (text.trim()) {
			this.cancelTimer();
			this.textDrivesField = true;
			this.mathfield.value = textToLatex(text);
			this.statusEl?.setText("Typed text is converted as you go. Use brackets to group, and / for fractions.");
		} else if (this.textDrivesField) {
			this.textDrivesField = false;
			this.mathfield.value = "";
		}
		this.updateButtons();
	}

	onClose(): void {
		this.contentEl.win.removeEventListener("resize", this.onResize);
		this.cancelTimer();
		this.contentEl.empty();
	}

	private pointFromEvent(event: PointerEvent): Point {
		const rect = this.padEl?.getBoundingClientRect();
		return [event.clientX - (rect?.left ?? 0), event.clientY - (rect?.top ?? 0)];
	}

	private onPointerDown(event: PointerEvent): void {
		if (!this.padEl || event.button > 0) {
			return;
		}
		this.padEl.setPointerCapture(event.pointerId);
		this.cancelTimer();
		this.redoStack = [];
		this.currentStroke = {
			points: [this.pointFromEvent(event)],
			width: this.options.settings.drawStrokeWidth,
		};
		this.paintStroke(this.currentStroke);
	}

	private onPointerMove(event: PointerEvent): void {
		if (!this.currentStroke) {
			return;
		}
		const events = event.getCoalescedEvents?.() ?? [event];
		for (const item of events.length > 0 ? events : [event]) {
			this.currentStroke.points.push(this.pointFromEvent(item));
		}
		this.redraw();
	}

	private onPointerUp(): void {
		if (!this.currentStroke) {
			return;
		}
		this.strokes.push(this.currentStroke);
		this.currentStroke = null;
		this.updateButtons();
		if (this.options.settings.drawAutoRecognize) {
			this.scheduleRecognition();
		}
	}

	private paintStroke(stroke: Stroke): void {
		const pad = this.padEl;
		const ctx = pad?.getContext("2d");
		if (!pad || !ctx || stroke.points.length === 0) {
			return;
		}
		ctx.strokeStyle = pad.win.getComputedStyle(pad).color;
		ctx.lineWidth = stroke.width ?? this.options.settings.drawStrokeWidth;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";

		const pts = stroke.points;
		ctx.beginPath();
		ctx.moveTo(pts[0][0], pts[0][1]);
		if (pts.length === 1) {
			ctx.lineTo(pts[0][0] + 0.01, pts[0][1]);
		} else if (pts.length === 2) {
			ctx.lineTo(pts[1][0], pts[1][1]);
		} else {
			for (let i = 1; i < pts.length - 1; i++) {
				const midX = (pts[i][0] + pts[i + 1][0]) / 2;
				const midY = (pts[i][1] + pts[i + 1][1]) / 2;
				ctx.quadraticCurveTo(pts[i][0], pts[i][1], midX, midY);
			}
			const last = pts[pts.length - 1];
			ctx.lineTo(last[0], last[1]);
		}
		ctx.stroke();
	}

	private drawGuidelines(ctx: CanvasRenderingContext2D, width: number, height: number): void {
		if (!this.options.settings.drawShowGuideLines || !this.padEl) {
			return;
		}
		const muted = this.padEl.win.getComputedStyle(this.padEl).borderTopColor || "rgba(128,128,128,0.22)";
		ctx.save();
		ctx.strokeStyle = muted;
		ctx.globalAlpha = 0.35;
		ctx.lineWidth = 1;
		ctx.setLineDash([4, 6]);

		for (const ratio of [0.28, 0.5, 0.72]) {
			const y = Math.round(height * ratio) + 0.5;
			ctx.beginPath();
			ctx.moveTo(12, y);
			ctx.lineTo(width - 12, y);
			ctx.stroke();
		}
		ctx.restore();
	}

	private redraw(): void {
		const pad = this.padEl;
		const ctx = pad?.getContext("2d");
		if (!pad || !ctx) {
			return;
		}
		const dpr = pad.win.devicePixelRatio || 1;
		const rect = pad.getBoundingClientRect();
		pad.width = Math.round(rect.width * dpr);
		pad.height = Math.round(rect.height * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, rect.width, rect.height);

		this.drawGuidelines(ctx, rect.width, rect.height);
		for (const stroke of this.strokes) {
			this.paintStroke(stroke);
		}
		if (this.currentStroke) {
			this.paintStroke(this.currentStroke);
		}
	}

	private toggleGuidelines(): void {
		this.options.settings.drawShowGuideLines = !this.options.settings.drawShowGuideLines;
		this.guideBtn?.toggleClass("is-active", this.options.settings.drawShowGuideLines);
		this.options.onSettingsChange?.();
		this.redraw();
	}

	private undo(): void {
		const removed = this.strokes.pop();
		if (!removed) {
			return;
		}
		this.redoStack.push(removed);
		this.redraw();
		this.updateButtons();
		if (this.strokes.length === 0) {
			this.resetRecognizedOutput();
		} else {
			this.scheduleRecognition();
		}
	}

	private redo(): void {
		const restored = this.redoStack.pop();
		if (!restored) {
			return;
		}
		this.strokes.push(restored);
		this.redraw();
		this.updateButtons();
		this.scheduleRecognition();
	}

	private clear(): void {
		this.cancelTimer();
		this.strokes = [];
		this.redoStack = [];
		this.currentStroke = null;
		this.redraw();
		this.resetRecognizedOutput();
		this.updateButtons();
	}

	private resetRecognizedOutput(): void {
		this.tokens = [];
		this.activeTokenId = null;
		if (this.mathfield) {
			this.mathfield.value = "";
		}
		this.renderTokenChips();
		this.statusEl?.setText("Draw with your mouse, trackpad, or stylus. Everything runs locally on your device.");
		this.updateButtons();
	}

	private cancelTimer(): void {
		if (this.timer !== null) {
			this.contentEl.win.clearTimeout(this.timer);
			this.timer = null;
		}
	}

	private scheduleRecognition(): void {
		this.cancelTimer();
		this.timer = this.contentEl.win.setTimeout(() => {
			this.timer = null;
			this.runRecognition(false);
		}, AUTO_RECOGNIZE_DELAY_MS);
	}

	private runRecognition(manual: boolean): void {
		if (this.strokes.length === 0) {
			if (manual) {
				new Notice("Draw a symbol or formula on the pad first.");
			}
			return;
		}
		const result = recognizeStrokes(this.strokes);
		this.textDrivesField = false;
		if (this.textInput) {
			this.textInput.value = "";
		}
		this.tokens = result.tokens;
		this.activeTokenId = null;
		if (this.mathfield) {
			this.mathfield.value = result.latex;
		}
		this.renderTokenChips();
		this.statusEl?.setText(
			result.latex
				? "Click any symbol chip below to swap alternatives, or edit the formula directly."
				: "Keep drawing to form a symbol."
		);
		this.updateButtons();
	}

	private renderTokenChips(): void {
		if (!this.chipsEl || !this.altMenuEl) {
			return;
		}
		this.chipsEl.empty();
		this.altMenuEl.empty();
		this.altMenuEl.addClass("hidden");

		if (this.tokens.length === 0) {
			return;
		}

		const sorted = [...this.tokens].sort((a, b) => a.bbox.minX - b.bbox.minX);
		for (const token of sorted) {
			if (token.candidates.length <= 1) continue;
			const chip = this.chipsEl.createEl("button", {
				cls: "mathpad-token-chip",
				text: token.latex,
				attr: { type: "button", title: "Click to choose another symbol match" },
			});
			chip.toggleClass("is-active", this.activeTokenId === token.id);
			chip.addEventListener("click", () => {
				this.activeTokenId = this.activeTokenId === token.id ? null : token.id;
				this.renderTokenChips();
			});
		}

		if (this.activeTokenId) {
			const selected = this.tokens.find((t) => t.id === this.activeTokenId);
			if (selected && selected.candidates.length > 1) {
				this.altMenuEl.removeClass("hidden");
				this.altMenuEl.createSpan({ cls: "mathpad-alt-label", text: "Alternatives:" });
				for (const cand of selected.candidates) {
					const opt = this.altMenuEl.createEl("button", {
						cls: "mathpad-alt-btn",
						text: cand.latex,
						attr: { type: "button" },
					});
					opt.toggleClass("is-selected", cand.latex === selected.latex);
					opt.addEventListener("click", () => {
						selected.latex = cand.latex;
						selected.kind = cand.kind;
						const rebuilt = rebuildLatexFromTokens(this.tokens);
						if (this.mathfield) {
							this.mathfield.value = rebuilt;
						}
						this.activeTokenId = null;
						this.renderTokenChips();
						this.updateButtons();
					});
				}
			}
		}
	}

	private updateButtons(): void {
		if (this.undoBtn) this.undoBtn.disabled = this.strokes.length === 0;
		if (this.redoBtn) this.redoBtn.disabled = this.redoStack.length === 0;
		if (this.insertBtn) this.insertBtn.disabled = !(this.mathfield?.value.trim().length);
	}

	private insert(): void {
		const raw = this.mathfield?.value.trim() ?? "";
		if (!raw) {
			return;
		}
		const latex = toMathJaxLatex(raw);
		const target = this.options.target.isOpen() ? this.options.target : this.options.fallback?.();
		if (!target?.isOpen()) {
			new Notice(this.options.target.closedMessage);
			return;
		}
		target.insert(latex);
		new Notice(target.addedMessage);
		this.close();
	}
}
