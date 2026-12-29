import type { MathfieldElement } from "mathlive";
import { finishRenderMath, loadMathJax, renderMath } from "obsidian";
import { INFINITY_LATEX, matchesInfinityCommand } from "./mathjax-compat";
import { STACK_EDITABLE } from "./stack-template";
import { suggestionPortal } from "./suggestion-portal";
import { isDirectStatisticsQuery, statisticsMatches } from "./statistics-formulas";

const infinityChoice = { id: "infinity", name: "Infinity", latex: INFINITY_LATEX };

/** Extend the equation's native LaTeX mode without replacing its ordinary commands. */
export function attachStatisticsCommands(field: MathfieldElement): WeakSet<KeyboardEvent> {
	const latexEnter = new WeakSet<KeyboardEvent>();
	const owner = () => field.ownerDocument;
	const isFocused = () => field.matches(":focus-within") || owner().activeElement === field;
	let panel: HTMLElement | undefined;
	let choices: { id: string; name: string; latex: string; description?: string }[] = [];
	let index = 0;
	let lastQuery: string | undefined;
	let unwatch: (() => void) | undefined;
	let renderGeneration = 0;
	let mathJax: Promise<void> | undefined;

	const close = () => {
		renderGeneration++;
		panel?.remove();
		panel = undefined;
		lastQuery = undefined;
		choices = [];
		unwatch?.();
		unwatch = undefined;
	};
	const query = () => field.isConnected && field.mode === "latex"
		? /\\([a-z0-9]*)$/i.exec(field.getValue(0, field.position))?.[1] : undefined;
	const choose = (latex: string, id?: string) => {
		if (!field.isConnected || field.mode !== "latex") return;
		// Discard only the command buffer; MathLive restores the insertion point.
		field.executeCommand(["complete", "reject"]);
		const radical = id === "squareroot";
		const stack = id === "stack";
		field.insert(radical ? String.raw`\sqrt{#?}` : stack ? STACK_EDITABLE : latex, {
			format: "latex", insertionMode: "replaceSelection", selectionMode: radical || stack ? "placeholder" : "after",
		});
		field.focus();
	};
	const position = () => {
		if (!panel || !field.isConnected || !isFocused()) return close();
		const { doc, bounds } = suggestionPortal(field);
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
	const usesNativeCommand = (command: string) => !isDirectStatisticsQuery(command) && Array.from(
		suggestionPortal(field).doc.querySelectorAll<HTMLElement>("#mathlive-suggestion-popover [data-command]")
	).some((row) => row.dataset.command === "\\" + command);
	const render = () => {
		const current = query();
		if (current === undefined || !isFocused()) return close();
		// Keep ordinary LaTeX built-ins, but let explicit formula names win collisions (e.g. correlation).
		const matches = matchesInfinityCommand(current) ? [infinityChoice]
			: usesNativeCommand(current) ? [] : statisticsMatches(current);
		if (matches.length === 0) return close(); // Ordinary LaTeX suggestions stay native.
		if (current === lastQuery && panel) return;
		const { doc } = suggestionPortal(field);
		if (panel?.ownerDocument !== doc && panel) close();
		lastQuery = current;
		choices = matches.slice(0, 24);
		if (!panel) {
			panel = doc.body.createDiv({ cls: "mathpad-statistics-suggestions" });
			panel.setAttribute("role", "group");
			panel.setAttribute("aria-label", "Equation suggestions");
			panel.addEventListener("mousedown", (event) => event.preventDefault());
			const win = doc.defaultView;
			// Canvas cards can be transformed, clipped, or stacked above ordinary menus.
			// A manual top-layer popover keeps the menu outside the card's clipping region.
			if (typeof panel.showPopover === "function") {
				panel.setAttribute("popover", "manual");
				try { panel.showPopover(); } catch { panel.removeAttribute("popover"); }
			}
			let frame: number | undefined;
			const trackCanvas = () => {
				position();
				if (panel && win) frame = win.requestAnimationFrame(trackCanvas);
			};
			const editorDoc = owner();
			if ((editorDoc !== doc || field.closest(".canvas-node")) && win) frame = win.requestAnimationFrame(trackCanvas);
			doc.addEventListener("scroll", position, true);
			if (editorDoc !== doc) editorDoc.addEventListener("scroll", position, true);
			win?.addEventListener("resize", position);
			win?.visualViewport?.addEventListener("resize", position);
			unwatch = () => {
				if (frame !== undefined) win?.cancelAnimationFrame(frame);
				doc.removeEventListener("scroll", position, true);
				if (editorDoc !== doc) editorDoc.removeEventListener("scroll", position, true);
				win?.removeEventListener("resize", position);
				win?.visualViewport?.removeEventListener("resize", position);
			};
		}
		panel.replaceChildren();
		const generation = ++renderGeneration;
		const previews: { el: HTMLElement; latex: string }[] = [];
		for (const formula of choices) {
			const button = panel.createEl("button", { attr: { type: "button", tabindex: "-1" } });
			const label = button.createSpan({ cls: "mathpad-statistics-label" });
			label.createSpan({ text: formula.name });
			if (formula.id === "populationstdev" || formula.id === "std-dev") {
				const denominator = formula.id === "populationstdev" ? "N" : "n−1";
				label.createSpan({ cls: "mathpad-statistics-denominator", text: `÷ ${denominator}` });
			}
			const preview = button.createSpan({ cls: "mathpad-statistics-preview", text: formula.latex });
			previews.push({ el: preview, latex: formula.latex });
			if ((formula.id === "regressionforecastvariance" || formula.id === "regressionforecastse") && formula.description) {
				button.createSpan({ cls: "mathpad-statistics-description", text: formula.description });
			}
			button.addEventListener("click", () => choose(formula.latex, formula.id));
		}
		mathJax ??= loadMathJax();
		void mathJax.then(async () => {
			if (!panel || generation !== renderGeneration) return;
			for (const { el, latex } of previews) {
				try { el.replaceChildren(renderMath(latex, false)); } catch { /* Keep readable LaTeX. */ }
			}
			await finishRenderMath();
			if (panel && generation === renderGeneration) {
				select(index);
				position();
			}
		}).catch(() => { mathJax = undefined; });
		select(0);
		position();
	};
	field.addEventListener("mode-change", () => { if (field.mode === "latex") queueMicrotask(render); else close(); });
	field.addEventListener("input", () => queueMicrotask(render));
	field.addEventListener("selection-change", () => queueMicrotask(render));
	// MathLive can notify mode changes before the first backslash is in its buffer.
	// Read again after the native key completes, including when no input event fires.
	field.addEventListener("keyup", () => { if (field.mode === "latex") render(); }, { capture: true });
	field.addEventListener("blur", close);
	field.addEventListener("unmount", close);
	const continuesPhrase = (key: string | null) => {
		const current = query();
		// Space is part of names such as "correlation coefficient". Enter or tap inserts.
		return (key === " " || key === "-") && !!current && !usesNativeCommand(current) && statisticsMatches(current).length > 0;
	};
	field.addEventListener("beforeinput", (event: InputEvent) => {
		if (continuesPhrase(event.data)) event.preventDefault();
	}, { capture: true });
	field.addEventListener("keydown", (event: KeyboardEvent) => {
		if (field.mode !== "latex") return;
		const { key } = event;
		if (key === "Enter") latexEnter.add(event);
		if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
		if (key === "Enter") {
			const command = query();
			if (command && matchesInfinityCommand(command)) {
				event.preventDefault();
				event.stopImmediatePropagation();
				choose(INFINITY_LATEX);
				return;
			}
		}
		if (continuesPhrase(key)) {
			event.preventDefault();
			event.stopImmediatePropagation();
			return;
		}
		if (panel && (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === "Escape")) {
			event.preventDefault();
			event.stopImmediatePropagation();
			if (key === "ArrowDown" || key === "ArrowUp") select(index + (key === "ArrowDown" ? 1 : -1));
			if (key === "Enter" && choices[index]) choose(choices[index].latex, choices[index].id);
			if (key === "Escape") field.executeCommand(["complete", "reject"]);
		}
	}, { capture: true });
	return latexEnter;
}
