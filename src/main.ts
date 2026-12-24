import type { EditorView } from "@codemirror/view";
import {
	App,
	Editor,
	MarkdownView,
	Menu,
	Notice,
	Plugin,
	PluginSettingTab,
	Setting,
	type SettingDefinitionItem,
	type TextAreaComponent,
	TFile,
} from "obsidian";
import { shouldYieldBinomialSlash } from "./binomial-coefficient";
import { DrawModal } from "./draw-modal";
import { MathPadEditorModal } from "./editor-modal";
import { convertToEquation, EquationSuggest, type EquationRange } from "./equation-suggest";
import { registerBundledMathFonts } from "./fonts";
import { FormulaLibraryModal } from "./formula-library";
import { GuideModal } from "./guide-modal";
import { HelpModal } from "./help-modal";
import { alignmentOfSection } from "./equation-align";
import { createInlineMathExtension } from "./inline-editor";
import {
	ensureMathfieldRegistered,
	type FormulaTarget,
	fitVirtualKeyboardSpace,
	noticeWithAction,
	releaseVirtualKeyboardFrom,
	stopWatchingKeyboardTaps,
	styleVirtualKeyboardInPopout,
} from "./mathfield";
import { findEnclosingMath } from "./math-parsing";
import { toMathJaxLatex } from "./mathjax-compat";
import { DEFAULT_SETTINGS, type MathPadSettings } from "./settings";
import { applyEquationSize, normalizeEquationSize, RENDERED_EQUATION_SIZES } from "./equation-size";
import {
	isCommunityPluginEnabled,
	LATEX_SUITE_PLUGIN_ID,
	QUICK_LATEX_PLUGIN_ID,
	readQuickLatexShorthands,
	setActiveShorthands,
	shorthandSourceExtension,
} from "./shorthands";
import { formatShorthands, parseShorthands, PRESET_SHORTHANDS } from "./shorthands-core";
import { WelcomeModal } from "./welcome-modal";

const BODY_CLASSES = [
	"mathpad-hide-rendered-inline",
	"mathpad-hide-rendered-block",
	"mathpad-hide-mathjax-inline",
	"mathpad-hide-mathjax-block",
	"mathpad-inline-widgets-active",
	"mathpad-block-widgets-active",
	"mathpad-editing-inline",
	"mathpad-editing-block",
];

type BooleanSettingKey = {
	[K in keyof MathPadSettings]: MathPadSettings[K] extends boolean ? K : never;
}[keyof MathPadSettings];

const shorthandCount = (count: number) => `${count} ${count === 1 ? "shorthand" : "shorthands"}`;

export default class MathPadPlugin extends Plugin {
	settings: MathPadSettings = { ...DEFAULT_SETTINGS };
	private lastNoteView: MarkdownView | null = null;
	private showRawLatex = false;

	async onload(): Promise<void> {
		this.registerMarkdownPostProcessor((el, ctx) => {
			const blocks = el.matches(".math-block") ? [el] : Array.from(el.querySelectorAll<HTMLElement>(".math-block"));
			for (const block of blocks) {
				const info = ctx.getSectionInfo(block);
				if (!info) {
					continue;
				}
				const align = alignmentOfSection(info.text.split("\n").slice(info.lineStart, info.lineEnd + 1));
				if (align !== "center") {
					block.dataset.mathpadAlign = align;
				}
			}
		});

		try {
			await ensureMathfieldRegistered();
		} catch (err) {
			console.error("MathPad: couldn't start the math editor", err);
			new Notice(`MathPad: couldn't start the math editor (${err instanceof Error ? err.message : String(err)})`, 15000);
		}

		const vkb = activeWindow.mathVirtualKeyboard as typeof activeWindow.mathVirtualKeyboard | undefined | null;
		if (vkb) {
			vkb.addEventListener("virtual-keyboard-toggle", styleVirtualKeyboardInPopout);
			vkb.addEventListener("virtual-keyboard-toggle", fitVirtualKeyboardSpace);
			vkb.addEventListener("geometrychange", fitVirtualKeyboardSpace);
			this.register(() => {
				vkb.removeEventListener("virtual-keyboard-toggle", styleVirtualKeyboardInPopout);
				vkb.removeEventListener("virtual-keyboard-toggle", fitVirtualKeyboardSpace);
				vkb.removeEventListener("geometrychange", fitVirtualKeyboardSpace);
			});
		}

		await this.loadSettings();
		this.applyShorthands();

		this.addCommand({
			id: "open-modal",
			name: "Add full-line math",
			editorCallback: (editor: Editor) => this.openEditorModal(editor, false),
		});

		this.addCommand({
			id: "open-modal-inline",
			name: "Add inline math",
			editorCallback: (editor: Editor) => this.openEditorModal(editor, true),
		});

		const equationPopup = (editor: Editor) => this.openEditorModal(editor, false);
		const equations = new EquationSuggest(this.app, () => this.settings.equationSlash, equationPopup,
			(editor, range) => this.openEditorModal(editor, true, range),
			() => this.settings.enableInlineEditorMode && this.settings.enableInlineMathWidgets && !this.showRawLatex,
			() => {
				const id = "math-symbols-slash";
				if (!isCommunityPluginEnabled(this.app, id)) return false;
				const app = this.app as unknown as { plugins?: { plugins?: Record<string, Parameters<typeof shouldYieldBinomialSlash>[0]> } };
				return shouldYieldBinomialSlash(app.plugins?.plugins?.[id]);
			});
		this.registerEditorSuggest(equations);
		this.app.workspace.onLayoutReady(() => equations.prioritise());
		this.registerEvent(this.app.workspace.on("layout-change", () => equations.prioritise()));
		this.registerEvent(this.app.workspace.on("active-leaf-change", () => equations.prioritise()));

		this.addCommand({
			id: "convert-to-equation",
			name: "Convert line or selection to equation",
			editorCallback: (editor: Editor) => convertToEquation(editor, { mode: "line" }, () => equationPopup(editor)),
		});

		this.addCommand({
			id: "convert-paragraph-to-equation",
			name: "Convert paragraph to equation",
			editorCallback: (editor: Editor) => convertToEquation(editor, { mode: "block" }, () => equationPopup(editor)),
		});

		this.addCommand({
			id: "type-formula",
			name: "Type formula from text",
			callback: () => this.drawFormulaIntoNote(true),
		});

		this.addCommand({
			id: "draw-formula",
			name: "Draw formula",
			callback: () => this.drawFormulaIntoNote(),
		});

		this.addCommand({
			id: "find-formula",
			name: "Find a formula",
			callback: () => this.findFormula(),
		});

		this.addCommand({
			id: "toggle-raw-latex",
			name: "Show raw LaTeX in notes, or editors again",
			callback: () => this.toggleRawLatex(),
		});

		this.addCommand({
			id: "open-guide",
			name: "Open the guide",
			callback: () => this.openGuide(),
		});

		this.addCommand({
			id: "open-help",
			name: "Help: how to type math",
			callback: () => this.openHelp(),
		});

		this.registerEvent(
			this.app.workspace.on("file-menu", (menu, file, source) => {
				if (
					source !== "more-options" ||
					!(file instanceof TFile) ||
					file.extension !== "md" ||
					!this.settings.enableInlineEditorMode
				) {
					return;
				}
				menu.addItem((item) =>
					item
						.setTitle(this.showRawLatex ? "Show visual math editors" : "Show raw LaTeX")
						.setIcon(this.showRawLatex ? "sigma" : "code")
						.setSection("view")
						.onClick(() => this.toggleRawLatex())
				);
			})
		);

		this.registerEvent(
			this.app.workspace.on("editor-menu", (menu, editor) => {
				menu.addItem((item) =>
					item
						.setTitle("Type formula from text")
						.setIcon("keyboard")
						.setSection("insert")
						.onClick(() => this.drawFormulaIntoNote(true))
				);
				menu.addItem((item) =>
					item
						.setTitle("Draw formula")
						.setIcon("pencil-line")
						.setSection("insert")
						.onClick(() => this.drawFormulaIntoNote())
				);
				menu.addItem((item) =>
					item
						.setTitle("Find a formula")
						.setIcon("search")
						.setSection("insert")
						.onClick(() => this.findFormula(editor))
				);
			})
		);

		this.addRibbonIcon("sigma", "MathPad", (event) => {
			const menu = new Menu();
			menu.addItem((item) =>
				item.setTitle("Type formula from text").setIcon("keyboard").onClick(() => this.drawFormulaIntoNote(true))
			);
			menu.addItem((item) =>
				item.setTitle("Draw formula").setIcon("pencil-line").onClick(() => this.drawFormulaIntoNote())
			);
			menu.addItem((item) =>
				item.setTitle("Find a formula").setIcon("search").onClick(() => this.findFormula())
			);
			menu.addItem((item) =>
				item.setTitle("Add full-line math").setIcon("square-function").onClick(() => this.openEditorFromActiveNote(false))
			);
			menu.addItem((item) =>
				item.setTitle("Add inline math").setIcon("function-square").onClick(() => this.openEditorFromActiveNote(true))
			);
			menu.addSeparator();
			menu.addItem((item) => item.setTitle("What MathPad can do").setIcon("compass").onClick(() => this.openGuide()));
			menu.addItem((item) => item.setTitle("Help: how to type math").setIcon("circle-help").onClick(() => this.openHelp()));
			menu.showAtMouseEvent(event);
		});

		this.registerEvent(
			this.app.workspace.on("active-leaf-change", (leaf) => {
				if (leaf?.view instanceof MarkdownView) {
					this.lastNoteView = leaf.view;
				}
			})
		);

		this.registerEditorExtension(
			createInlineMathExtension({
				getSettings: () => this.settings,
				openEditorWindow: (view, range, inline) => this.openEditorWindowAt(view, range, inline),
				openDrawPad: (target) => this.openDrawPad(target),
				openFormulaLibrary: (insert) => this.openFormulaLibrary(insert),
				openHelp: () => this.openHelp(),
				formulaFocused: () => this.showHelpTip(),
				showsRawLatex: () => this.showRawLatex,
			})
		);
		this.registerEditorExtension(shorthandSourceExtension());

		this.addSettingTab(new MathPadSettingTab(this.app, this));

		this.registerEvent(
			this.app.workspace.on("window-open", (workspaceWindow) => {
				registerBundledMathFonts(workspaceWindow.doc);
				this.updateMathJaxVisibility(workspaceWindow.doc);
			})
		);

		this.registerEvent(
			this.app.workspace.on("window-close", (workspaceWindow) => {
				releaseVirtualKeyboardFrom(workspaceWindow.doc, this.app.workspace.containerEl.doc.body);
			})
		);

		this.updateMathJaxVisibility();

		this.app.workspace.onLayoutReady(() => {
			this.lastNoteView = this.app.workspace.getActiveViewOfType(MarkdownView);
			this.app.workspace.updateOptions();
			if (!this.settings.welcomeShown) {
				this.settings.welcomeShown = true;
				void this.saveSettings();
				new WelcomeModal(
					this.app,
					() => this.openEditorFromActiveNote(false),
					() => this.drawFormulaIntoNote(),
					() => this.openGuide(),
					() => this.drawFormulaIntoNote(true)
				).open();
			}
			void this.offerQuickLatexImport();
		});
	}

	onunload(): void {
		stopWatchingKeyboardTaps();
		for (const doc of this.getOpenDocuments()) {
			doc.body.removeClasses(BODY_CLASSES);
			applyEquationSize(doc.body.style, 100);
		}
		this.app.workspace.updateOptions();
	}

	async loadSettings(): Promise<void> {
		const saved = (await this.loadData()) as Partial<MathPadSettings> | null;
		this.settings = Object.assign({}, DEFAULT_SETTINGS, saved);
		this.settings.renderedEquationSize = normalizeEquationSize(this.settings.renderedEquationSize);
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		this.applyShorthands();
		this.updateMathJaxVisibility();
		this.app.workspace.updateOptions();
	}

	shorthandsInSourceMode(): boolean {
		const mode = this.settings.shorthandsInSource;
		if (mode !== "auto") {
			return mode === "on";
		}
		return (
			!isCommunityPluginEnabled(this.app, QUICK_LATEX_PLUGIN_ID) &&
			!isCommunityPluginEnabled(this.app, LATEX_SUITE_PLUGIN_ID)
		);
	}

	applyShorthands(): void {
		setActiveShorthands({
			preset: this.settings.shorthandPreset,
			custom: this.settings.shorthands,
			inSourceMode: () => this.shorthandsInSourceMode(),
		});
	}

	async importQuickLatexShorthands(): Promise<number> {
		const found = await readQuickLatexShorthands(this.app);
		const preset = parseShorthands(PRESET_SHORTHANDS);
		const own = parseShorthands(this.settings.shorthands);
		let added = 0;
		for (const [key, snippet] of found) {
			if (preset.get(key) === snippet || own.has(key)) {
				continue;
			}
			own.set(key, snippet);
			added += 1;
		}
		this.settings.shorthands = formatShorthands(own);
		this.settings.shorthandPreset = true;
		await this.saveSettings();
		return added;
	}

	private async offerQuickLatexImport(): Promise<void> {
		if (this.settings.quickLatexImportOffered) {
			return;
		}
		const pluginDir = `${this.app.vault.configDir}/plugins/${QUICK_LATEX_PLUGIN_ID}`;
		if (!(await this.app.vault.adapter.exists(pluginDir))) {
			return;
		}
		this.settings.quickLatexImportOffered = true;
		await this.saveSettings();
		const found = await readQuickLatexShorthands(this.app);
		const message =
			found.size > 0
				? `Coming from Quick Latex? Import your ${shorthandCount(found.size)} into MathPad.`
				: "Coming from Quick Latex? Use its shorthands inside MathPad.";
		noticeWithAction(message, "Import", () => void this.importAndReport(), 30000);
	}

	async importAndReport(): Promise<void> {
		const added = await this.importQuickLatexShorthands();
		new Notice(
			(added > 0
				? `Imported ${shorthandCount(added)} and enabled Quick Latex defaults.`
				: "Enabled Quick Latex shorthands.") + " Type a shorthand in a formula and press Space."
		);
	}

	openEditorModal(editor: Editor, inline: boolean, commandRange?: EquationRange): void {
		new MathPadEditorModal(
			this.app,
			editor,
			{
				openDrawPad: (target) => this.openDrawPad(target),
				openFormulaLibrary: (insert) => this.openFormulaLibrary(insert),
				openHelp: () => this.openHelp(),
				openGuide: () => this.openGuide(),
			},
			inline,
			commandRange
		).open();
	}

	private openEditorFromActiveNote(inline: boolean): void {
		const view = this.findNoteView();
		if (!view?.editor) {
			new Notice("Open a Markdown note first.");
			return;
		}
		this.openEditorModal(view.editor, inline);
	}

	private openEditorWindowAt(view: EditorView, range: { from: number; to: number; text: string }, inline: boolean): void {
		new MathPadEditorModal(this.app, null, {
			openDrawPad: (target) => this.openDrawPad(target),
			openFormulaLibrary: (insert) => this.openFormulaLibrary(insert),
			openHelp: () => this.openHelp(),
			openGuide: () => this.openGuide(),
		}, inline, undefined, {
			text: range.text,
			replace: (value) => {
				if (value === range.text) return;
				if (!view.dom.isConnected || view.state.readOnly || view.state.sliceDoc(range.from, range.to) !== range.text) {
					new Notice("This equation is no longer available in its original editor. Reopen it to make changes.");
					return;
				}
				view.dispatch({ changes: { from: range.from, to: range.to, insert: value }, selection: { anchor: range.from + value.length } });
			},
		}).open();
	}

	openDrawPad(target: FormulaTarget, focusText = false): void {
		new DrawModal(this.app, {
			settings: this.settings,
			target,
			focusText,
			fallback: () => this.noteFormulaTarget(),
			onSettingsChange: () => void this.saveSettings(),
		}).open();
	}

	drawFormulaIntoNote(focusText = false): void {
		const target = this.noteFormulaTarget();
		if (!target) {
			new Notice("Open a Markdown note first so the formula has somewhere to go.");
			return;
		}
		this.openDrawPad(target, focusText);
	}

	findFormula(editor?: Editor): void {
		const targetEditor = editor ?? this.findNoteView()?.editor;
		if (!targetEditor) {
			new Notice("Open a Markdown note first to insert a formula.");
			return;
		}
		const selection = targetEditor.getSelection().trim();
		this.openFormulaLibrary(
			(latex) => {
				insertMathAtCursor(targetEditor, latex);
				return true;
			},
			selection.length <= 80 && !selection.includes("$") ? selection : ""
		);
	}

	openFormulaLibrary(insert: (latex: string) => boolean, initialQuery = ""): void {
		new FormulaLibraryModal(this.app, insert, initialQuery).open();
	}

	openGuide(): void {
		new GuideModal(this.app, {
			addFormula: () => this.openEditorFromActiveNote(false),
			typeFormula: () => this.drawFormulaIntoNote(true),
			drawFormula: () => this.drawFormulaIntoNote(),
			findFormula: () => this.findFormula(),
			openHelp: () => this.openHelp(),
		}).open();
	}

	openHelp(query = ""): void {
		new HelpModal(
			this.app,
			{
				run: (action) => {
					switch (action) {
						case "add-inline":
							return this.openEditorFromActiveNote(true);
						case "type":
							return this.drawFormulaIntoNote(true);
						case "draw":
							return this.drawFormulaIntoNote();
						case "find-formula":
							return this.findFormula();
						case "raw-latex":
							return this.toggleRawLatex();
						case "settings":
							return this.openSettings();
					}
				},
			},
			query
		).open();
	}

	openSettings(): void {
		const setting = (this.app as unknown as { setting?: { open(): void; openTabById(id: string): void } }).setting;
		setting?.open();
		setting?.openTabById(this.manifest.id);
	}

	showHelpTip(): void {
		if (this.settings.helpTipShown) {
			return;
		}
		this.settings.helpTipShown = true;
		void this.saveSettings();
		const tip = createFragment((frag) => {
			const el = frag.createDiv({ cls: "mathpad-help-tip" });
			el.createDiv({ cls: "mathpad-help-tip-title", text: "New to math typing?" });
			el.createDiv({ text: "Type / for a fraction, ^ for a power, _ for an index, and alpha for α." });
			const link = el.createEl("a", { cls: "mathpad-help-tip-link", text: "Open offline help", href: "#" });
			link.addEventListener("click", (event) => {
				event.preventDefault();
				this.openHelp();
			});
		});
		new Notice(tip, 15000);
	}

	toggleRawLatex(): void {
		this.showRawLatex = !this.showRawLatex;
		this.updateMathJaxVisibility();
		this.app.workspace.updateOptions();
	}

	private findNoteView(): MarkdownView | null {
		const active = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (active) {
			return active;
		}
		if (this.lastNoteView?.file && this.lastNoteView.containerEl.isConnected) {
			return this.lastNoteView;
		}
		const leaf = this.app.workspace.getLeavesOfType("markdown")[0];
		return leaf?.view instanceof MarkdownView ? leaf.view : null;
	}

	private noteFormulaTarget(): FormulaTarget | null {
		const view = this.findNoteView();
		if (!view?.file) {
			return null;
		}
		const file = view.file;
		return {
			isOpen: () => view.file === file && view.containerEl.isConnected,
			insert: (latex) => insertMathAtCursor(view.editor, latex),
			addedMessage: "Formula inserted into note",
			closedMessage: "The note was closed before inserting.",
		};
	}

	private getOpenDocuments(): Document[] {
		const docs = new Set<Document>([this.app.workspace.containerEl.doc]);
		this.app.workspace.iterateAllLeaves((leaf) => {
			docs.add(leaf.view.containerEl.doc);
		});
		return Array.from(docs);
	}

	updateMathJaxVisibility(extraDocument?: Document): void {
		const editorOn =
			this.settings.enableInlineEditorMode && !this.showRawLatex && !this.settings.editOnlyAtCursor;
		const hideInline =
			editorOn && (this.settings.hideRenderedInlineMath || this.settings.enableInlineMathWidgets);
		const hideBlock =
			editorOn && (this.settings.hideRenderedBlockMath || this.settings.enableBlockMathWidgets);

		const documents = new Set(this.getOpenDocuments());
		if (extraDocument) documents.add(extraDocument);
		for (const doc of documents) {
			applyEquationSize(doc.body.style, this.settings.renderedEquationSize);
			doc.body.toggleClass("mathpad-hide-mathjax-inline", hideInline);
			doc.body.toggleClass("mathpad-hide-mathjax-block", hideBlock);
			doc.body.toggleClass("mathpad-hide-rendered-inline", hideInline);
			doc.body.toggleClass("mathpad-hide-rendered-block", hideBlock);
			doc.body.toggleClass("mathpad-inline-widgets-active", editorOn && this.settings.enableInlineMathWidgets);
			doc.body.toggleClass("mathpad-block-widgets-active", editorOn && this.settings.enableBlockMathWidgets);
		}
	}
}

function insertMathAtCursor(editor: Editor, rawLatex: string): void {
	const latex = toMathJaxLatex(rawLatex);
	const cursor = editor.getCursor();
	const offset = editor.posToOffset(cursor);
	let text: string;
	if (findEnclosingMath(editor.getValue(), offset)) {
		text = latex;
	} else if (editor.getLine(cursor.line).trim() === "") {
		text = `$$\n${latex}\n$$`;
	} else {
		text = `$${latex}$`;
	}
	editor.replaceRange(text, cursor);
	editor.setCursor(editor.offsetToPos(offset + text.length));
}

interface SettingRow {
	name: string;
	desc: string;
	addControl: (setting: Setting) => void;
}

interface SettingGroup {
	heading?: string;
	rows: SettingRow[];
}

const SETTINGS_INTRO =
	"MathPad is 100% local, free forever, and requires no account. Edit math visually in Live Preview, type plain text and get a formula, draw equations on your laptop, or insert formulas from the offline library.";

export class MathPadSettingTab extends PluginSettingTab {
	constructor(app: App, private readonly plugin: MathPadPlugin) {
		super(app, plugin);
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		const intro: SettingDefinitionItem = {
			name: "",
			searchable: false,
			render: (setting: Setting) => {
				setting.settingEl.empty();
				setting.settingEl.addClass("mathpad-settings-intro-row");
				setting.settingEl.createEl("p", { cls: "mathpad-settings-intro", text: SETTINGS_INTRO });
			},
		};
		return [
			intro,
			...this.groups().map((group): SettingDefinitionItem => ({
				type: "group",
				heading: group.heading,
				items: group.rows.map((row) => ({
					name: row.name,
					desc: row.desc,
					render: (setting: Setting) => row.addControl(setting),
				})),
			})),
		];
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.createEl("p", { cls: "mathpad-settings-intro", text: SETTINGS_INTRO });

		for (const group of this.groups()) {
			if (group.heading) {
				new Setting(containerEl).setName(group.heading).setHeading();
			}
			for (const row of group.rows) {
				row.addControl(new Setting(containerEl).setName(row.name).setDesc(row.desc));
			}
		}
	}

	private groups(): SettingGroup[] {
		const toggle = (key: BooleanSettingKey) => (setting: Setting) => {
			setting.addToggle((tc) =>
				tc.setValue(this.plugin.settings[key]).onChange(async (val) => {
					this.plugin.settings[key] = val;
					await this.plugin.saveSettings();
				})
			);
		};

		return [
			{
				rows: [
					{
						name: "Guide",
						desc: "Overview of MathPad's local features.",
						addControl: (setting) => {
							setting.addButton((btn) => btn.setButtonText("Open the guide").onClick(() => this.plugin.openGuide()));
						},
					},
					{
						name: "Offline help",
						desc: "How to type fractions, powers, Greek letters, and matrices.",
						addControl: (setting) => {
							setting.addButton((btn) => btn.setButtonText("Open help").onClick(() => this.plugin.openHelp()));
						},
					},
				],
			},
			{
				heading: "Slash command",
				rows: [
					{
						name: "Type /equation or /formula",
						desc: "Turn the current line into an equation block without opening a window.",
						addControl: toggle("equationSlash"),
					},
				],
			},
			{
				heading: "Drawing pad",
				rows: [
					{
						name: "Auto-recognize after lifting pen",
						desc: "Automatically convert strokes to LaTeX shortly after each stroke finishes.",
						addControl: toggle("drawAutoRecognize"),
					},
					{
						name: "Show guideline lines",
						desc: "Display subtle horizontal guide lines on the drawing pad.",
						addControl: toggle("drawShowGuideLines"),
					},
					{
						name: "Stroke width",
						desc: "Pen thickness in pixels on the drawing pad.",
						addControl: (setting) => {
							setting.addSlider((slider) =>
								slider
									.setLimits(2, 6, 1)
									.setValue(this.plugin.settings.drawStrokeWidth)
									.onChange(async (val) => {
										this.plugin.settings.drawStrokeWidth = val;
										await this.plugin.saveSettings();
									})
							);
						},
					},
				],
			},
			{
				heading: "Equation display",
				rows: [
					{
						name: "Rendered equation size",
						desc: "Adjust finished math in notes and canvas without changing the equation. 100% uses the original size.",
						addControl: (setting) => {
							setting.addDropdown((dropdown) => {
								for (const size of RENDERED_EQUATION_SIZES) {
									dropdown.addOption(String(size), size === 100 ? "100% (default)" : size + "%");
								}
								dropdown.setValue(String(this.plugin.settings.renderedEquationSize)).onChange(async (value) => {
									this.plugin.settings.renderedEquationSize = normalizeEquationSize(Number(value));
									await this.plugin.saveSettings();
								});
							});
						},
					},
				],
			},
			{
				heading: "Inline editor",
				rows: [
					{
						name: "Enable inline editor mode",
						desc: "Render editable MathLive widgets directly in Live Preview.",
						addControl: toggle("enableInlineEditorMode"),
					},
					{
						name: "Enable inline math widgets",
						desc: "Show visual math widgets for $...$ expressions.",
						addControl: toggle("enableInlineMathWidgets"),
					},
					{
						name: "Enable block math widgets",
						desc: "Show visual math widgets for $$...$$ blocks.",
						addControl: toggle("enableBlockMathWidgets"),
					},
					{
						name: "Hide rendered inline math",
						desc: "Hide Obsidian's MathJax overlay for inline math while widgets are active.",
						addControl: toggle("hideRenderedInlineMath"),
					},
					{
						name: "Hide rendered block math",
						desc: "Hide Obsidian's MathJax overlay for block math while widgets are active.",
						addControl: toggle("hideRenderedBlockMath"),
					},
					{
						name: "Update inline widgets immediately",
						desc: "Write changes to Markdown on every keystroke, or only when leaving the field.",
						addControl: toggle("immediateInlineUpdate"),
					},
					{
						name: "Arrow key navigation between editor and widgets",
						desc: "Use arrow keys at formula boundaries to enter and exit visual math widgets.",
						addControl: toggle("arrowKeyNavigation"),
					},
					{
						name: "Edit only the formula at the cursor",
						desc: "Keep other formulas rendered by Obsidian and activate MathPad only on the formula under the cursor.",
						addControl: toggle("editOnlyAtCursor"),
					},
				],
			},
			{
				heading: "Shorthands",
				rows: [
					{
						name: "Quick Latex shorthands",
						desc: "Type a shorthand and press Space inside a formula: al becomes α, sq becomes √, bb becomes \\mathbb.",
						addControl: toggle("shorthandPreset"),
					},
					{
						name: "Your shorthands",
						desc: "One per line in key:::snippet; format. Use #cursor for cursor placement.",
						addControl: (setting) => {
							let area: TextAreaComponent | null = null;
							setting.addTextArea((text) => {
								area = text;
								text.inputEl.rows = 6;
								text.inputEl.addClass("mathpad-shorthands-input");
								text
									.setPlaceholder("rr:::\\mathbb{R};\nvec:::\\vec{#cursor};")
									.setValue(this.plugin.settings.shorthands)
									.onChange(async (val) => {
										this.plugin.settings.shorthands = val;
										await this.plugin.saveSettings();
									});
							});
							setting.addButton((btn) =>
								btn
									.setButtonText("Import from Quick Latex")
									.setTooltip("Import shorthands from Quick Latex in this vault")
									.onClick(async () => {
										await this.plugin.importAndReport();
										area?.setValue(this.plugin.settings.shorthands);
									})
							);
						},
					},
					{
						name: "Shorthands in typed LaTeX",
						desc: "Expand shorthands when typing raw LaTeX between $ signs. Automatic defers to Quick Latex or Latex Suite if enabled.",
						addControl: (setting) => {
							setting.addDropdown((dd) =>
								dd
									.addOption("auto", "Automatic")
									.addOption("on", "On")
									.addOption("off", "Off")
									.setValue(this.plugin.settings.shorthandsInSource)
									.onChange(async (val) => {
										this.plugin.settings.shorthandsInSource = val as MathPadSettings["shorthandsInSource"];
										await this.plugin.saveSettings();
									})
							);
						},
					},
				],
			},
		];
	}
}
