import { App, Modal, Platform, finishRenderMath, loadMathJax, renderMath, setIcon } from "obsidian";
import rawTopics from "./data/help-topics.json";
import { OfflineHelpIndex, type HelpTopic } from "./help-search";

export interface HelpActionRunner {
	run(action: string): void;
}

let cachedIndex: OfflineHelpIndex | null = null;

function getHelpIndex(): OfflineHelpIndex {
	if (!cachedIndex) {
		cachedIndex = new OfflineHelpIndex(rawTopics as HelpTopic[]);
	}
	return cachedIndex;
}

function renderLatexPreview(latex: string, parent: HTMLElement): void {
	try {
		const el = renderMath(latex, false);
		if (el.querySelector("mjx-merror")) {
			parent.createEl("code", { text: latex });
			return;
		}
		parent.appendChild(el);
	} catch {
		parent.createEl("code", { text: latex });
	}
}

export class HelpModal extends Modal {
	private inputEl!: HTMLInputElement;
	private resultsEl!: HTMLElement;
	private shown: HelpTopic[] = [];
	private selected = 0;

	constructor(
		app: App,
		private readonly runner: HelpActionRunner,
		private readonly initialQuery = ""
	) {
		super(app);
	}

	onOpen(): void {
		this.modalEl.addClass("mathpad-help-modal");
		this.setTitle("MathPad offline help");
		const { contentEl } = this;

		const search = contentEl.createDiv({ cls: "mathpad-help-search" });
		setIcon(search.createSpan({ cls: "mathpad-help-search-icon" }), "search");
		this.inputEl = search.createEl("input", {
			type: "search",
			attr: {
				placeholder: "How to… write a fraction, draw a formula, make a matrix",
				"aria-label": "Search help",
				spellcheck: "false",
			},
		});
		this.inputEl.value = this.initialQuery;
		this.inputEl.addEventListener("input", () => this.render());
		this.inputEl.addEventListener("keydown", (event) => this.onKey(event));

		this.resultsEl = contentEl.createDiv({ cls: "mathpad-help-results", attr: { role: "listbox" } });

		const footer = contentEl.createDiv({ cls: "mathpad-help-footer" });
		footer.createSpan({ text: "100% offline · Free forever · No account needed" });

		this.render();
		void loadMathJax().then(() => this.render());
		contentEl.win.setTimeout(() => this.inputEl.focus(), 0);
	}

	private render(): void {
		const query = this.inputEl.value;
		const scroll = this.resultsEl.scrollTop;
		this.resultsEl.empty();

		const searching = query.trim().length > 0;
		this.shown = searching ? getHelpIndex().search(query) : getHelpIndex().basics();
		this.selected = Math.min(this.selected, Math.max(0, this.shown.length - 1));

		if (!searching) {
			this.resultsEl.createDiv({ cls: "mathpad-help-heading", text: "Getting started" });
		} else if (this.shown.length === 0) {
			this.resultsEl.createDiv({
				cls: "mathpad-help-empty",
				text: "No matching help topic found. Try words like “fraction”, “draw”, “matrix”, or “greek”.",
			});
		}

		this.shown.forEach((topic, idx) => this.renderTopic(topic, idx));
		void finishRenderMath();
		this.resultsEl.scrollTop = searching ? 0 : scroll;
	}

	private renderTopic(topic: HelpTopic, index: number): void {
		const item = this.resultsEl.createDiv({
			cls: "mathpad-help-item",
			attr: { role: "option", "aria-selected": String(index === this.selected) },
		});
		item.toggleClass("is-selected", index === this.selected);

		const head = item.createDiv({ cls: "mathpad-help-item-head" });
		head.createDiv({ cls: "mathpad-help-item-title", text: topic.title });
		if (topic.latex) {
			renderLatexPreview(topic.latex, head.createDiv({ cls: "mathpad-help-preview" }));
		}

		const keys = Platform.isMacOS && topic.macKeys ? topic.macKeys : topic.keys;
		if (topic.kind === "shortcut" && topic.typed) {
			const how = item.createDiv({ cls: "mathpad-help-how" });
			how.appendText("Type ");
			topic.typed.forEach((val, n) => {
				if (n > 0) how.appendText(" or ");
				how.createEl("kbd", { text: val });
			});
		} else if (topic.kind === "key" && keys) {
			const how = item.createDiv({ cls: "mathpad-help-how" });
			how.appendText("Press ");
			keys.forEach((key, n) => {
				if (n > 0) how.appendText(" or ");
				how.createEl("kbd", { text: key });
			});
		}

		item.createDiv({ cls: "mathpad-help-answer", text: topic.answer });

		if (topic.action) {
			const foot = item.createDiv({ cls: "mathpad-help-item-foot" });
			const btn = foot.createEl("button", { text: topic.actionText ?? "Try it", cls: "mod-cta" });
			btn.addEventListener("click", (event) => {
				event.stopPropagation();
				this.choose(topic);
			});
		}

		item.addEventListener("click", () => {
			this.selected = index;
			this.choose(topic);
		});
		item.addEventListener("mousemove", () => {
			if (this.selected !== index) {
				this.select(index);
			}
		});
	}

	private select(index: number): void {
		this.selected = index;
		this.resultsEl.querySelectorAll(".mathpad-help-item").forEach((el, i) => {
			el.toggleClass("is-selected", i === index);
			el.setAttr("aria-selected", String(i === index));
			if (i === index) el.scrollIntoView({ block: "nearest" });
		});
	}

	private onKey(event: KeyboardEvent): void {
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			const step = event.key === "ArrowDown" ? 1 : -1;
			this.select((this.selected + step + this.shown.length) % Math.max(1, this.shown.length));
		} else if (event.key === "Enter" && this.shown[this.selected]) {
			event.preventDefault();
			this.choose(this.shown[this.selected]);
		}
	}

	private choose(topic: HelpTopic): void {
		if (topic.action) {
			this.close();
			this.runner.run(topic.action);
		}
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
