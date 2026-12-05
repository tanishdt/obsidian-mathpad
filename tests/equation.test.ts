import assert from "node:assert/strict";
import test from "node:test";
import { buildEquationBlock, matchEquationTrigger, paragraphRange } from "../src/equation";

test("matches a typed /equation only", () => {
	assert.deepEqual(matchEquationTrigger("x /equ"), { query: "equ", start: 2 });
	assert.equal(matchEquationTrigger("/equation block")?.query, "equation block");
	assert.equal(matchEquationTrigger("/table"), null);
	assert.equal(matchEquationTrigger("a/eq"), null);
	// Shorter text is left to other slash menus
	assert.equal(matchEquationTrigger("/e"), null);
});

test("converts plain text on a line", () => {
	assert.deepEqual(buildEquationBlock(["change in y / change in x"]).lines, ["$$", "\\frac{\\Delta y}{\\Delta x}", "$$"]);
	assert.deepEqual(buildEquationBlock(["- x^2"]).lines, ["- $$", "  x^{2}", "  $$"]);
	assert.deepEqual(buildEquationBlock(["> \\alpha"]).lines, ["> $$", "> \\alpha", "> $$"]);
	assert.deepEqual(buildEquationBlock([""]), { lines: ["$$", "", "$$"], cursor: { line: 1, ch: 0 } });
});

test("aligns a paragraph on =", () => {
	assert.deepEqual(buildEquationBlock(["a = 1", "b = 2"]).lines, ["$$", "\\begin{aligned}", "a&=1 \\\\", "b&=2", "\\end{aligned}", "$$"]);
	assert.deepEqual(paragraphRange(["intro", "", "a = 1", "b = 2", "", "end"], 3), [2, 3]);
});
