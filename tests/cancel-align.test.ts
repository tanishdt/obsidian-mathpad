import assert from "node:assert/strict";
import test from "node:test";
import { cancelAcrossEquation, toggleCancelText, unwrapCancel } from "../src/cancel";
import { alignmentOfSection, readAlignment, withAlignment } from "../src/equation-align";

const cancel = (latex: string, sel: string) => cancelAcrossEquation(latex, sel)?.latex;

test("cancels the same term on both sides", () => {
	assert.equal(cancel("c+s=I+c", "c"), "\\cancel{c}+s=I+\\cancel{c}");
	assert.equal(cancel("c + s = I + c", "c"), "\\cancel{c} + s = I + \\cancel{c}");
	assert.equal(cancel("x+2y=z+2y", "2y"), "x+\\cancel{2y}=z+\\cancel{2y}");
});

test("respects signs", () => {
	assert.equal(cancel("a-c=b-c", "c"), "a-\\cancel{c}=b-\\cancel{c}");
	const mixed = cancelAcrossEquation("a+c=b-c", "c");
	assert.equal(mixed?.sides, 1);
	assert.equal(mixed?.latex, "a+\\cancel{c}=b-c");
});

test("only top-level terms count, so c inside a fraction is left alone", () => {
	assert.equal(cancel("c+\\frac{c}{2}=y+c", "c"), "\\cancel{c}+\\frac{c}{2}=y+\\cancel{c}");
	assert.equal(cancelAcrossEquation("\\frac{c}{2}=1", "c"), null);
});

test("toggling an already crossed-out pair restores it", () => {
	const once = cancelAcrossEquation("c+s=I+c", "c");
	assert.ok(once);
	const twice = cancelAcrossEquation(once.latex, "c");
	assert.equal(twice?.latex, "c+s=I+c");
	assert.equal(twice?.removed, true);
});

test("a selected crossed-out term still finds its partner", () => {
	assert.equal(cancel("\\cancel{c}+s=I+c", "\\cancel{c}"), "c+s=I+c");
});

test("works inside aligned rows and across rows independently", () => {
	assert.equal(
		cancel("\\begin{aligned}a+c&=b+c\\\\d&=e+c\\end{aligned}", "c"),
		"\\begin{aligned}a+\\cancel{c}&=b+\\cancel{c}\\\\d&=e+c\\end{aligned}"
	);
});

test("handles inequalities and relation commands", () => {
	assert.equal(cancel("a+c\\le b+c", "c"), "a+\\cancel{c}\\le b+\\cancel{c}");
	assert.equal(cancel("a+c>b+c", "c"), "a+\\cancel{c}>b+\\cancel{c}");
});

test("a term that is not in the formula returns null", () => {
	assert.equal(cancelAcrossEquation("a+b=c", "z"), null);
	assert.equal(cancelAcrossEquation("a+b=c", ""), null);
});

test("toggleCancelText wraps and unwraps", () => {
	assert.equal(toggleCancelText("c"), "\\cancel{c}");
	assert.equal(toggleCancelText("\\cancel{c}"), "c");
	assert.equal(toggleCancelText("\\cancel{a}+\\cancel{b}"), "\\cancel{\\cancel{a}+\\cancel{b}}");
	assert.equal(unwrapCancel("\\cancel{\\frac{a}{b}}"), "\\frac{a}{b}");
	assert.equal(unwrapCancel("\\cancel{a}b"), null);
});

test("alignment marker round trips", () => {
	assert.deepEqual(readAlignment("x=y"), { body: "x=y", align: "center" });
	assert.equal(withAlignment("x=y", "left"), "x=y\n% mathpad-align: left\n");
	assert.deepEqual(readAlignment(withAlignment("x=y", "right")), { body: "x=y", align: "right" });
	assert.equal(withAlignment(withAlignment("x=y", "left"), "center"), "x=y");
	assert.equal(withAlignment(withAlignment("x=y", "left"), "right"), "x=y\n% mathpad-align: right\n");
	assert.deepEqual(readAlignment("\nx=y\n% mathpad-align: left\n"), { body: "\nx=y", align: "left" });
});

test("alignmentOfSection reads a block from note lines", () => {
	assert.equal(alignmentOfSection(["$$", "x=y", "% mathpad-align: right", "$$"]), "right");
	assert.equal(alignmentOfSection(["$$", "x=y", "$$"]), "center");
	assert.equal(alignmentOfSection(["no math"]), "center");
});
