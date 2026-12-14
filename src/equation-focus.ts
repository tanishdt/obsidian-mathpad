import type { EditorView } from "@codemirror/view";
import type { MathfieldElement } from "mathlive";

/** Canvas may restore its Markdown caret or rebuild the card editor after insertion. */
export function focusNewField(initial: EditorView | null, from: number, to: number): void {
	if (!initial) return;
	const doc = initial.dom.ownerDocument;
	const win = doc.defaultView;
	if (!win) return;
	const card = initial.dom.closest(".canvas-node");
	const scope = card ?? initial.dom;
	const inserted = initial.state.sliceDoc(from, to);
	const sameDocument = initial.state.doc;
	const fieldSelector = "math-field[data-from][data-to]";
	const touched = new WeakSet<MathfieldElement>();
	let stopped = false;
	let running = false;
	let frame: number | undefined;
	let timer: number | undefined;

	const stop = () => {
		stopped = true;
		if (frame !== undefined) win.cancelAnimationFrame(frame);
		if (timer !== undefined) win.clearTimeout(timer);
		doc.removeEventListener("pointerdown", stop, true);
		doc.removeEventListener("focusin", onFocus, true);
		doc.removeEventListener("keydown", onKey, true);
		win.removeEventListener("blur", stop);
	};
	const onKey = (event: KeyboardEvent) => {
		if (event.key === "Tab" || event.key === "Escape" ||
			event.key.startsWith("Arrow") || event.metaKey || event.ctrlKey || event.altKey) stop();
	};
	const onFocus = () => {
		if (!running && !stopped) queueMicrotask(apply);
	};
	const apply = () => {
		if (stopped || running) return;
		if (!scope.isConnected) return stop();
		const active = doc.activeElement;
		if (active && active !== doc.body && !scope.contains(active)) return stop();
		// Use the live editor in the original card, never another card or pane.
		const editor = active?.closest(".cm-editor") ?? (initial.dom.isConnected ? initial.dom : null);
		if (!editor || !scope.contains(editor)) return;
		const field = Array.from(editor.querySelectorAll<MathfieldElement>(fieldSelector))
			.find(el => Number(el.dataset.from) >= from && Number(el.dataset.from) < to &&
				Number(el.dataset.to) <= to && !el.closest(".hidden") && el.getClientRects().length > 0);
		if (!field) return;
		const currentMath = active?.closest("math-field");
		if (currentMath && currentMath !== field) return stop();
		if (!touched.has(field)) {
			// A replacement editor must contain the same formula at the same offset.
			const live = editor === initial.dom ? initial : (initial.constructor as typeof EditorView).findFromDOM(editor as HTMLElement);
			if (!live || (live.state.doc !== sameDocument && live.state.sliceDoc(from, to) !== inserted)) return stop();
		}
		if (active === field || field.matches(":focus-within")) return;
		running = true;
		try {
			field.focus();
			if ((doc.activeElement === field || field.matches(":focus-within")) && !touched.has(field)) {
				field.position = field.lastOffset;
				touched.add(field);
			}
		} finally {
			running = false;
		}
	};
	const tick = () => {
		apply();
		if (!stopped) frame = win.requestAnimationFrame(tick);
	};
	doc.addEventListener("pointerdown", stop, true);
	doc.addEventListener("focusin", onFocus, true);
	doc.addEventListener("keydown", onKey, true);
	win.addEventListener("blur", stop);
	timer = win.setTimeout(stop, card ? 700 : 250);
	apply();
	if (!stopped) frame = win.requestAnimationFrame(tick);
}
