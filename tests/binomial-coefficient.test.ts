import assert from "node:assert/strict";
import test from "node:test";
import { BINOMIAL_SLASH_NAME, insertBinomialSlash, matchBinomialSlash, shouldYieldBinomialSlash } from "../src/binomial-coefficient";

test("exact n choose k alias does not capture partial or unrelated menus", () => {
	assert.deepEqual(matchBinomialSlash("Before /n choose k"), { query: BINOMIAL_SLASH_NAME, start: 7 });
	assert.deepEqual(matchBinomialSlash("/N  CHOOSE K"), { query: BINOMIAL_SLASH_NAME, start: 0 });
	assert.equal(matchBinomialSlash("/n"), null);
	assert.equal(matchBinomialSlash("/n choose"), null);
	assert.equal(matchBinomialSlash("/n choose kitten"), null);
	assert.equal(matchBinomialSlash("https://example.test/n choose k"), null);
	assert.equal(matchBinomialSlash("Code: ` /n choose k"), null);
	assert.deepEqual(matchBinomialSlash("Code: `x` /n choose k"), { query: BINOMIAL_SLASH_NAME, start: 10 });
});

test("selecting the alias replaces the typed phrase only and puts the caret after the math", () => {
	let line = "Before /n choose k and after.";
	let caret = 0;
	const editor = {
		replaceRange(value: string, from: { ch: number }, to?: { ch: number }) {
			line = line.slice(0, from.ch) + value + line.slice(to?.ch ?? from.ch);
		},
		setCursor(to: number | { ch: number }, ch?: number) { caret = typeof to === "number" ? ch ?? 0 : to.ch; },
	};
	insertBinomialSlash(editor, { line: 0, ch: 7 }, { line: 0, ch: 18 });
	assert.equal(line, "Before $\\binom{n}{k}$ and after.");
	assert.equal(line.slice(caret), " and after.");
});

test("only a loaded compatible Math Symbols slash menu owns the shared alias", () => {
	const settings = { slashEnabled: true, trigger: "/" };
	assert.equal(shouldYieldBinomialSlash(undefined), false);
	assert.equal(shouldYieldBinomialSlash({ manifest: { version: "1.3.0" }, settings }), false);
	assert.equal(shouldYieldBinomialSlash({ manifest: { version: "1.3.1" } }), false);
	assert.equal(shouldYieldBinomialSlash({ manifest: { version: "1.3.1" }, settings }), true);
	assert.equal(shouldYieldBinomialSlash({ manifest: { version: "1.10.0" }, settings }), true);
	assert.equal(shouldYieldBinomialSlash({ manifest: { version: "1.3.1" }, settings: { ...settings, slashEnabled: false } }), false);
	assert.equal(shouldYieldBinomialSlash({ manifest: { version: "2.0.0" }, settings: { ...settings, trigger: ";" } }), false);
});
