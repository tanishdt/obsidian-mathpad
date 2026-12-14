import { strict as assert } from "node:assert";
import { test } from "node:test";
import { focusNewField } from "../src/equation-focus";

function fixture() {
	const frames = new Map<number, () => void>();
	const timers = new Map<number, () => void>();
	let count = 0;
	const win = Object.assign(new EventTarget(), {
		requestAnimationFrame(fn: () => void) { frames.set(++count, fn); return count; },
		cancelAnimationFrame(id: number) { frames.delete(id); },
		setTimeout(fn: () => void) { timers.set(++count, fn); return count; },
		clearTimeout(id: number) { timers.delete(id); },
	});
	const doc = Object.assign(new EventTarget(), { defaultView: win, activeElement: null as unknown, body: {} });
	const card = {
		isConnected: true,
		members: new Set<unknown>(),
		contains(el: unknown) { return this.members.has(el); },
	};
	function editor() {
		const dom = {
			isConnected: true, ownerDocument: doc,
			closest: () => card, querySelectorAll: () => [field],
		};
		const source = { closest: (s: string) => s === ".cm-editor" ? dom : null };
		const field = {
			dataset: { from: "3", to: "3" },
			lastOffset: 0, position: -1,
			closest: (s: string) => s === "math-field" ? field : s === ".cm-editor" ? dom : null,
			getClientRects: () => [{}],
			matches: () => doc.activeElement === field,
			focus() { focus(field); },
		};
		const view = {
			dom, state: { doc: {}, sliceDoc: () => "$$\n\n$$" },
			constructor: { findFromDOM: () => view },
		};
		for (const el of [dom, source, field]) card.members.add(el);
		return { dom, source, field, view };
	}
	function focus(el: unknown) {
		doc.activeElement = el;
		doc.dispatchEvent(new Event("focusin"));
	}
	const first = editor();
	focus(first.source);
	return {
		first, doc, focus, editor, frames, timers,
		start() { focusNewField(first.view as unknown as Parameters<typeof focusNewField>[0], 0, 6); },
	};
}

test("slash insertion focuses immediately and reclaims focus after a delayed Canvas caret restore", async () => {
	const f = fixture();
	f.start();
	assert.equal(f.doc.activeElement, f.first.field);
	assert.equal(f.first.field.position, 0);
	for (let i = 0; i < 8; i++) {
		const [id, frame] = f.frames.entries().next().value!;
		f.frames.delete(id);
		frame();
	}
	f.focus(f.first.source);
	await Promise.resolve();
	assert.equal(f.doc.activeElement, f.first.field);
	const latest = f.timers.values().next().value!;
	latest();
	f.focus(f.first.source);
	await Promise.resolve();
	assert.equal(f.doc.activeElement, f.first.source);
	assert.equal(f.frames.size, 0);
});

test("focus follows a rebuilt editor in the same Canvas card", async () => {
	const f = fixture();
	f.start();
	f.first.dom.isConnected = false;
	const replacement = f.editor();
	f.focus(replacement.source);
	await Promise.resolve();
	assert.equal(f.doc.activeElement, replacement.field);
});

test("focus never steals from another card or overrides a click", async () => {
	for (const clicked of [false, true]) {
		const f = fixture();
		f.start();
		if (clicked) f.doc.dispatchEvent(new Event("pointerdown"));
		const target = clicked ? f.first.source : { closest: () => null };
		f.focus(target);
		await Promise.resolve();
		assert.equal(f.doc.activeElement, target);
	}
});
