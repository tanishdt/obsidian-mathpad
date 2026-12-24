import { App, Modal, setIcon } from "obsidian";

export interface GuideActions {
	addFormula(): void;
	typeFormula(): void;
	drawFormula(): void;
	findFormula(): void;
	openHelp(): void;
}

export class GuideModal extends Modal {
	constructor(app: App, private readonly actions: GuideActions) {
		super(app);
	}

	onOpen(): void {
		this.modalEl.addClass("mathpad-guide-modal");
		this.setTitle("What MathPad can do");
		const { contentEl } = this;
		contentEl.empty();

		const guide = contentEl.createDiv({ cls: "mathpad-guide" });

		const section = (
			icon: string,
			title: string,
			text: string,
			button?: { text: string; run: () => void; cta?: boolean }
		) => {
			const row = guide.createDiv({ cls: "mathpad-guide-section" });
			setIcon(row.createDiv({ cls: "mathpad-guide-icon" }), icon);
			const body = row.createDiv({ cls: "mathpad-guide-body" });
			body.createEl("h3", { text: title });
			body.createEl("p", { text });
			if (button) {
				const btn = body.createEl("button", { text: button.text, cls: button.cta ? "mod-cta" : "" });
				btn.addEventListener("click", () => {
					this.close();
					button.run();
				});
			}
		};

		section(
			"keyboard",
			"Type plain text, get a formula",
			"Write change in y / change in x, (a+b)/(c+d), x^2 or sqrt(x+1) and MathPad turns it into a proper formula as you type: slashes become fractions, brackets nest, and Greek names become symbols.",
			{ text: "Type a formula", run: () => this.actions.typeFormula(), cta: true }
		);
		section(
			"pencil-line",
			"Draw formulas locally on your laptop",
			"Sketch math with your mouse, trackpad, or stylus. Stroke recognition and 2D layout parsing run completely on your device with zero cloud calls.",
			{ text: "Open draw pad", run: () => this.actions.drawFormula() }
		);
		section(
			"search",
			"Offline formula library",
			"Search built-in formulas across Algebra, Calculus, Linear algebra, statistics, CFA Quant, physics and more. Type /formula followed by a name in your note, or search the offline library.",
			{ text: "Find a formula", run: () => this.actions.findFormula() }
		);
		section(
			"square-function",
			"Edit formulas visually in place",
			"Click any $…$ or $$…$$ equation in Live Preview to edit fractions, roots, matrices, and Greek letters visually while your note stays clean Markdown LaTeX."
		);
		section(
			"plus-square",
			"Focused editor and virtual math keyboard",
			"Open a larger math workspace with an on-screen symbol keyboard via “Add inline math” or “Add full-line math”, or click the expand icon next to any formula.",
			{ text: "Add a formula", run: () => this.actions.addFormula() }
		);
		section(
			"zap",
			"Quick Latex shorthands",
			"Enable Quick Latex shorthands in Settings → MathPad to expand al + Space into α, sq + Space into √, or import your own shorthands."
		);
		section(
			"circle-help",
			"Offline LaTeX help and shortcuts",
			"Search keyboard shortcuts, matrix commands, and typing tips right inside Obsidian without leaving your notes.",
			{ text: "Open help", run: () => this.actions.openHelp() }
		);

		const footer = guide.createDiv({ cls: "mathpad-guide-footer" });
		footer.appendText("MathPad is free and open-source forever — 100% local, no account, no credits. ");
		footer.createEl("a", {
			text: "GitHub",
			href: "https://github.com/tanishdt/obsidian-mathpad",
		});
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
