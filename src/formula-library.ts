import { App, Notice, SuggestModal, finishRenderMath, loadMathJax, renderMath } from "obsidian";
import { searchOfflineFormulas, type FormulaEntry } from "./formula-search";

export type { FormulaEntry } from "./formula-search";
export { searchOfflineFormulas } from "./formula-search";

/**
 * 100% offline curated formula library search modal.
 */
export class FormulaLibraryModal extends SuggestModal<FormulaEntry> {
	constructor(
		app: App,
		private readonly insert: (latex: string) => boolean,
		initialQuery = ""
	) {
		super(app);
		this.modalEl.addClass("mathpad-formula-search");
		this.setPlaceholder("Find a formula by name, topic, or LaTeX (works 100% offline)");
		this.emptyStateText = "No matching formula found in the offline library.";
		this.setInstructions([
			{ command: "↑↓", purpose: "to navigate" },
			{ command: "↵", purpose: "to insert" },
			{ command: "esc", purpose: "to close" },
		]);
		if (initialQuery) {
			this.inputEl.value = initialQuery;
		}
	}

	onOpen(): void {
		void super.onOpen();
		void loadMathJax().then(() => {
			this.inputEl.dispatchEvent(new Event("input"));
		});
		if (this.inputEl.value) {
			this.inputEl.dispatchEvent(new Event("input"));
		}
	}

	getSuggestions(query: string): FormulaEntry[] {
		return searchOfflineFormulas(query, 20);
	}

	renderSuggestion(formula: FormulaEntry, el: HTMLElement): void {
		el.addClass("mathpad-formula-suggestion");
		const head = el.createDiv({ cls: "mathpad-formula-head" });
		head.createSpan({ cls: "mathpad-formula-name", text: formula.name });
		head.createSpan({ cls: "mathpad-formula-topic", text: formula.topic });

		const preview = el.createDiv({ cls: "mathpad-formula-preview" });
		try {
			preview.appendChild(renderMath(formula.latex, false));
			void finishRenderMath();
		} catch {
			preview.setText(formula.latex);
		}
		if (formula.description) {
			el.createDiv({ cls: "mathpad-formula-meta", text: formula.description });
		}
	}

	onChooseSuggestion(formula: FormulaEntry): void {
		if (this.insert(formula.latex)) {
			new Notice(`Inserted ${formula.name}`);
		}
	}
}
