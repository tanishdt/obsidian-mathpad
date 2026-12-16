import assert from "node:assert/strict";
import { test } from "node:test";
import { INLINE_SIZES, inlineSizeChoice, readInlineSize, withInlineSize } from "../src/inline-size";
import { collectMathRanges, mathWidgetRange, parseMathSelection } from "../src/math-parsing";

test("inline size choices round-trip nested TeX without changing the formula", () => {
	const latex = String.raw`\frac{1}{1+x^{2}}+\left\{y\right\}`;
	for (const size of INLINE_SIZES) {
		const stored = withInlineSize(latex, size.command);
		assert.deepEqual(readInlineSize(stored), { body: latex, size: size.command });
		assert.equal(withInlineSize(readInlineSize(stored).body, ""), latex);
	}
	assert.equal(withInlineSize("", "Large"), "");
	assert.equal(withInlineSize(" ", "huge"), " ");
	assert.equal(inlineSizeChoice("unsupported").label, "Default");
});

test("does not mistake a partially sized expression or malformed TeX for a whole size group", () => {
	for (const body of [String.raw`{\large a}+b`, String.raw`{\large \frac{a}{b}`, String.raw`x+{\huge y}`, String.raw`{\LargeThing x}`]) {
		assert.deepEqual(readInlineSize(body), { body, size: "" });
	}
});

test("inline selection and widget ranges keep neighboring note math and delimiters intact", () => {
	const source = "Profit $x$ versus margin $y$.";
	const ranges = collectMathRanges(source);
	assert.equal(ranges.length, 2);
	const start = source.indexOf("x");
	const range = mathWidgetRange(source, start, start + 1, true);
	assert.ok(range);
	const editing = parseMathSelection(range.text, true);
	assert.equal(editing.initialLatex, "x");
	const replacement = editing.resultRenderTemplate(withInlineSize("x", "Large"));
	const note = source.slice(0, range.from) + replacement + source.slice(range.to);
	assert.equal(note, "Profit ${\\Large x}$ versus margin $y$.");
	assert.equal(collectMathRanges(note).length, 2);
	assert.deepEqual(readInlineSize(parseMathSelection(replacement, true).initialLatex), { body: "x", size: "Large" });
});
