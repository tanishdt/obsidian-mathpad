import type { MathfieldElement } from "mathlive";
import { statisticsMatches } from "./statistics-formulas";

/** Extend the equation's native LaTeX mode without replacing its ordinary commands. */
export function attachStatisticsCommands(field: MathfieldElement): WeakSet<KeyboardEvent> {
	const latexEnter = new WeakSet<KeyboardEvent>();
	const doc = field.ownerDocument;
	let panel: HTMLElement | undefined;
	let choices: ReturnType<typeof statisticsMatches> = [];
	let index = 0;
	let lastQuery: string | undefined;
	let unwatch: (() => void) | undefined;

	const close = () => {
		panel?.remove();
		panel = undefined;
		lastQuery = undefined;
		choices = [];
		unwatch?.();
		unwatch = undefined;
	};
	const query = () => field.isConnected && field.mode === "latex"
		? /\\([a-z]*)$/i.exec(field.getValue(0, field.position))?.[1] : undefined;
	const choose = (latex: string) => {
		if (!field.isConnected || field.mode !== "latex") return;
		// Discard only the command buffer; MathLive restores the insertion point.
		field.executeCommand(["complete", "reject"]);
		field.insert(latex, { format: "latex", insertionMode: "replaceSelection", selectionMode: "after" });
		field.focus();
	};
	const position = () => {
		if (!panel || !field.isConnected || doc.activeElement !== field) return close();
		const bounds = field.getBoundingClientRect();
		const viewport = doc.defaultView?.visualViewport;
		const bottom = viewport ? viewport.offsetTop + viewport.height : doc.documentElement.clientHeight;
		const top = viewport?.offsetTop ?? 0;
		const below = bottom - bounds.bottom;
		const above = bounds.top - top;
		const showAbove = below < 190 && above > below;
		panel.style.maxHeight = `${Math.max(54, Math.min(240, (showAbove ? above : below) - 10))}px`;
		panel.style.left = `${Math.max(6, Math.min(bounds.left, doc.documentElement.clientWidth - panel.offsetWidth - 6))}px`;
		panel.style.top = `${Math.max(top + 4, showAbove ? bounds.top - panel.offsetHeight - 4 : bounds.bottom + 4)}px`;
	};
	const select = (next: number) => {
		const rows = panel?.querySelectorAll<HTMLButtonElement>("button");
		if (!rows?.length) return;
		index = (next + rows.length) % rows.length;
		rows.forEach((row, i) => row.classList.toggle("is-current", i === index));
		const row = rows[index];
		if (panel && row.offsetTop < panel.scrollTop) panel.scrollTop = row.offsetTop;
		else if (panel && row.offsetTop + row.offsetHeight > panel.scrollTop + panel.clientHeight) {
			panel.scrollTop = row.offsetTop + row.offsetHeight - panel.clientHeight;
		}
	};
	const render = () => {
		const current = query();
		if (current === undefined || doc.activeElement !== field) return close();
		// If the typed command is an exact built-in (for example \sin), keep MathLive in charge.
		const builtIn = Array.from(doc.querySelectorAll<HTMLElement>("#mathlive-suggestion-popover [data-command]"))
			.some((row) => row.dataset.command === "\\" + current);
		const matches = builtIn ? [] : statisticsMatches(current);
		if (matches.length === 0) return close(); // Ordinary LaTeX suggestions stay native.
		if (current === lastQuery && panel) return;
		lastQuery = current;
		choices = matches;
		if (!panel) {
			panel = doc.body.createDiv({ cls: "mathpad-statistics-suggestions" });
			panel.setAttribute("role", "group");
			panel.setAttribute("aria-label", "Statistics formulas");
			panel.addEventListener("mousedown", (event) => event.preventDefault());
			const win = doc.defaultView;
			doc.addEventListener("scroll", position, true);
			win?.addEventListener("resize", position);
			win?.visualViewport?.addEventListener("resize", position);
			unwatch = () => {
				doc.removeEventListener("scroll", position, true);
				win?.removeEventListener("resize", position);
				win?.visualViewport?.removeEventListener("resize", position);
			};
		}
		panel.replaceChildren();
		for (const formula of choices) {
			const button = panel.createEl("button", { text: formula.name, attr: { type: "button", tabindex: "-1" } });
			button.addEventListener("click", () => choose(formula.latex));
		}
		select(0);
		position();
	};
	field.addEventListener("mode-change", () => { if (field.mode === "latex") queueMicrotask(render); else close(); });
	field.addEventListener("input", () => queueMicrotask(render));
	field.addEventListener("selection-change", () => queueMicrotask(render));
	field.addEventListener("blur", close);
	field.addEventListener("unmount", close);
	const continuesPhrase = (key: string | null) => {
		const current = query();
		return (key === " " || key === "-") && !!current && !!panel && !statisticsMatches(current).some(
			(formula) => [formula.command, ...formula.aliases].includes(current.toLowerCase())
		);
	};
	field.addEventListener("beforeinput", (event: InputEvent) => {
		if (continuesPhrase(event.data)) event.preventDefault();
	}, { capture: true });
	field.addEventListener("keydown", (event: KeyboardEvent) => {
		if (field.mode !== "latex") return;
		const { key } = event;
		if (key === "Enter") latexEnter.add(event);
		if (event.ctrlKey || event.altKey || event.metaKey || !panel) return;
		if (continuesPhrase(key) || key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === "Escape") {
			event.preventDefault();
			event.stopImmediatePropagation();
			if (key === "ArrowDown" || key === "ArrowUp") select(index + (key === "ArrowDown" ? 1 : -1));
			if (key === "Enter" && choices[index]) choose(choices[index].latex);
			if (key === "Escape") field.executeCommand(["complete", "reject"]);
		}
	}, { capture: true });
	return latexEnter;
}
