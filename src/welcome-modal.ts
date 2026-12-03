import { App, Modal, Setting } from "obsidian";

export class WelcomeModal extends Modal {
	constructor(
		app: App,
		private readonly tryEditor: () => void,
		private readonly openDraw: () => void,
		private readonly openGuide: () => void,
		private readonly openType: () => void
	) {
		super(app);
	}

	onOpen(): void {
		this.modalEl.addClass("mathpad-welcome-modal");
		this.setTitle("Welcome to MathPad");
		const { contentEl } = this;
		contentEl.empty();

		const list = contentEl.createEl("ul", { cls: "mathpad-welcome-list" });
		const addItem = (title: string, desc: string) => {
			const li = list.createEl("li");
			li.createEl("strong", { text: title });
			li.createSpan({ text: ` ${desc}` });
		};

		addItem(
			"Type it, get a formula.",
			"Write change in y / change in x or (a+b)/(c+d) as plain text and MathPad builds the fraction, brackets and symbols for you."
		);
		addItem(
			"Or draw it on your laptop.",
			"Sketch math with your mouse, trackpad, or stylus and turn strokes into LaTeX locally with zero external servers."
		);
		addItem(
			"Edit formulas visually.",
			"Click any $…$ or $$…$$ equation in Live Preview and edit it directly — your notes stay plain LaTeX."
		);
		addItem(
			"100% local and free forever.",
			"No accounts, no credits, no cloud dependencies — includes an offline formula library and shortcut help."
		);

		new Setting(contentEl)
			.addButton((btn) =>
				btn.setButtonText("See guide").onClick(() => {
					this.close();
					this.openGuide();
				})
			)
			.addButton((btn) =>
				btn.setButtonText("Try the editor").onClick(() => {
					this.close();
					this.tryEditor();
				})
			)
			.addButton((btn) =>
				btn.setButtonText("Draw a formula").onClick(() => {
					this.close();
					this.openDraw();
				})
			)
			.addButton((btn) =>
				btn
					.setButtonText("Type a formula")
					.setCta()
					.onClick(() => {
						this.close();
						this.openType();
					})
			);
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
