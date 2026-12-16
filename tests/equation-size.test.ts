import assert from "node:assert/strict";
import test from "node:test";
import { applyEquationSize, normalizeEquationSize, RENDERED_EQUATION_SIZES } from "../src/equation-size";

test("normalizes only trusted saved size options", () => {
	for (const value of RENDERED_EQUATION_SIZES) assert.equal(normalizeEquationSize(value), value);
	for (const value of [undefined, null, -10, 10000, 140, NaN, "125", "1; color: red"]) {
		assert.equal(normalizeEquationSize(value), 100);
	}
});

test("applies equation scaling and restores native sizing without changing other styles", () => {
	const map = new Map([["--some-other-style", "11px"]]);
	const style = {
		setProperty(key: string, value: string) { map.set(key, value); },
		removeProperty(key: string) { const previous = map.get(key) ?? ""; map.delete(key); return previous; },
	};
	applyEquationSize(style, 150);
	assert.equal(map.get("--mathpad-rendered-equation-zoom"), "1.5");
	applyEquationSize(style, 75);
	assert.equal(map.get("--mathpad-rendered-equation-zoom"), "0.75");
	applyEquationSize(style, 100);
	assert.deepEqual([...map], [["--some-other-style", "11px"]]);
});
