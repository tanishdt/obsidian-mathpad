import { strict as assert } from "node:assert";
import { test } from "node:test";
import { collectMathRanges, mathWidgetRange } from "../src/math-parsing";

test("blank inline MathPad field is recognized and can be removed without losing prose", () => {
	const doc = "Before $ $ after";
	const [inline] = collectMathRanges(doc);
	assert.equal(inline.isInline, true);
	const range = mathWidgetRange(doc, inline.from, inline.to, true);
	assert.deepEqual(range, { from: 7, to: 10, text: "$ $" });
	assert.equal(doc.slice(0, range!.from) + doc.slice(range!.to), "Before  after");
	assert.equal(mathWidgetRange(doc, inline.from + 1, inline.to, true), null);
});

test("selected math range excludes surrounding text and identifies block delimiters", () => {
	const doc = "Previous\n$$\nx^2\n$$\nNext";
	const [block] = collectMathRanges(doc);
	const range = mathWidgetRange(doc, block.from, block.to, false);
	assert.equal(range?.text, "$$\nx^2\n$$");
	assert.equal(doc.slice(0, range!.from) + doc.slice(range!.to), "Previous\n\nNext");
	assert.equal(mathWidgetRange(doc, block.from, block.to, true), null);
});
