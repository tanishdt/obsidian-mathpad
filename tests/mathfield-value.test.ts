import assert from "node:assert/strict";
import test from "node:test";
import type { MathfieldElement } from "mathlive";
import { observeMathfieldValue } from "../src/mathfield-value";

test("observes a native LaTeX completion even without an input event", async () => {
	const field = Object.assign(new EventTarget(), { mode: "math", value: "1", isConnected: true });
	const saved: string[] = [];
	observeMathfieldValue(field as unknown as MathfieldElement, (value) => saved.push(value));
	field.mode = "latex";
	field.dispatchEvent(new Event("mode-change"));
	field.dispatchEvent(new Event("input"));
	assert.deepEqual(saved, []);
	field.mode = "math";
	field.dispatchEvent(new Event("mode-change"));
	// MathLive has not yet committed its equation when it first announces the mode change.
	field.value = String.raw`\frac{1}{\infty}`;
	await Promise.resolve();
	assert.deepEqual(saved, [field.value]);
});
