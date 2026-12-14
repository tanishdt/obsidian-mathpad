import assert from "node:assert/strict";
import test from "node:test";
import rawTopics from "../src/data/help-topics.json";
import { searchOfflineFormulas } from "../src/formula-search";
import { OfflineHelpIndex, type HelpTopic } from "../src/help-search";
import { collectMathRanges, findEnclosingMath, maskCodeRegions, parseMathSelection } from "../src/math-parsing";
import { matchesInfinityCommand, toMathJaxLatex } from "../src/mathjax-compat";
import { parseShorthands, toMathfieldSnippet, toSourceSnippet } from "../src/shorthands-core";

test("toMathJaxLatex normalizes MathLive tokens and placeholders", () => {
	assert.equal(toMathJaxLatex("\\int x\\differentialD x"), "\\int x\\mathrm{d} x");
	assert.equal(toMathJaxLatex("x^\\N + \\rarr"), "x^{\\mathbb{N}} + \\rightarrow");
	assert.equal(toMathJaxLatex("\\frac{\\placeholder{}}{2}"), "\\frac{}{2}");
	assert.equal(toMathJaxLatex("\\exponentialE^{\\imaginaryI\\pi}"), "\\mathrm{e}^{\\mathrm{i}\\pi}");
});

test("infinity autocomplete preserves the native infimum command", () => {
	assert.ok(matchesInfinityCommand("infi"));
	assert.ok(matchesInfinityCommand("infinity"));
	assert.ok(!matchesInfinityCommand("inf"));
	assert.ok(!matchesInfinityCommand("infty"));
	assert.ok(!matchesInfinityCommand("infinityX"));
	assert.equal(toMathJaxLatex(String.raw`\frac{1}{\infinity}`), String.raw`\frac{1}{\infty}`);
	assert.equal(toMathJaxLatex(String.raw`\inf_{x>0} f(x)+\infty`), String.raw`\inf_{x>0} f(x)+\infty`);
});

test("maskCodeRegions and collectMathRanges ignore $ inside code", () => {
	const md = [
		"Text $x + 1$ more",
		"Inline `$not_math$` end",
		"```bash",
		"echo $HOME $$not_math$$",
		"```",
		"$$",
		"y = x^2",
		"$$",
	].join("\n");

	const masked = maskCodeRegions(md);
	assert.equal(masked.length, md.length);

	const ranges = collectMathRanges(md);
	assert.equal(ranges.length, 2);
	assert.equal(md.slice(ranges[0].from, ranges[0].to), "x + 1");
	assert.equal(ranges[0].isInline, true);
	assert.equal(md.slice(ranges[1].from, ranges[1].to).trim(), "y = x^2");
	assert.equal(ranges[1].isInline, false);
});

test("findEnclosingMath and parseMathSelection locate and wrap formulas", () => {
	const text = "Let $a^2 + b^2 = c^2$ hold.";
	const found = findEnclosingMath(text, 8);
	assert.deepEqual(found, { from: 4, to: 21 });
	assert.equal(findEnclosingMath(text, 2), null);

	const parsed = parseMathSelection("$a^2$", true);
	assert.equal(parsed.initialLatex, "a^2");
	assert.equal(parsed.resultRenderTemplate("b^2"), "$b^2$");

	const emptyBlock = parseMathSelection("", false);
	assert.equal(emptyBlock.resultRenderTemplate("x"), "$$x$$");
	assert.equal(emptyBlock.resultRenderTemplate(""), "");
});

test("shorthand parsing and snippet expansion work cleanly", () => {
	const map = parseShorthands("al:::\\alpha;\nfr:::\\frac{#cursor}{};");
	assert.equal(map.get("al"), "\\alpha");
	assert.equal(map.get("fr"), "\\frac{#cursor}{}");

	assert.equal(toMathfieldSnippet("\\frac{#cursor}{}"), "\\frac{#?}{#?}");
	assert.deepEqual(toSourceSnippet("\\vec{#cursor}"), { text: "\\vec{}", cursor: 5 });
});

test("offline formula library finds formulas locally", () => {
	const hits = searchOfflineFormulas("quadratic");
	assert.ok(hits.length > 0);
	assert.equal(hits[0].id, "quadratic");

	const bayes = searchOfflineFormulas("bayes conditional");
	assert.ok(bayes.some((h) => h.id === "bayes"));
});

test("offline help index ranks typing and drawing topics", () => {
	const index = new OfflineHelpIndex(rawTopics as HelpTopic[]);
	const drawHits = index.search("handwriting sketch");
	assert.ok(drawHits.some((h) => h.id === "draw-formula"));

	const powerHits = index.search("exponent");
	assert.ok(powerHits.some((h) => h.id === "power"));
});
