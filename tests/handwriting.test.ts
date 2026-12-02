import assert from "node:assert/strict";
import test from "node:test";
import { SYMBOL_TEMPLATES, type Point } from "../src/handwriting-templates";
import { rebuildLatexFromTokens, recognizeStrokes, type Stroke } from "../src/handwriting";

/** Helper to place normalized template strokes at a box (x, y, w, h) with optional jitter. */
function place(
	latex: string,
	x: number,
	y: number,
	w: number,
	h: number,
	variant = 0,
	jitter = 0
): Stroke[] {
	const matches = SYMBOL_TEMPLATES.filter((t) => t.latex === latex);
	const tpl = matches[variant] ?? matches[0];
	assert.ok(tpl, `Missing template for ${latex}`);
	return tpl.strokes.map((pts) => ({
		points: pts.map(([nx, ny], idx): Point => {
			const dx = jitter ? Math.sin(idx * 2.1) * jitter : 0;
			const dy = jitter ? Math.cos(idx * 1.7) * jitter : 0;
			return [x + nx * w + dx, y + ny * h + dy];
		}),
	}));
}

test("recognizes single digits and symbols cleanly", () => {
	const singleGlyphs = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "+", "-", "=", "\\alpha", "\\pi", "\\theta", "\\infty", "\\Sigma"];
	for (const sym of singleGlyphs) {
		const strokes = place(sym, 40, 40, 60, 80, 0, 1.2);
		const res = recognizeStrokes(strokes);
		assert.equal(res.latex, sym, `Expected '${sym}' but got '${res.latex}'`);
	}
});

test("recognizes simple linear equation x + 2 = 5", () => {
	const strokes: Stroke[] = [
		...place("x", 20, 60, 44, 56, 0, 1),
		...place("+", 80, 68, 36, 38, 0, 1),
		...place("2", 132, 56, 44, 62, 0, 1),
		...place("=", 194, 72, 42, 26, 0, 1),
		...place("5", 256, 56, 44, 62, 0, 1),
	];
	const res = recognizeStrokes(strokes);
	assert.equal(res.latex, "x + 2 = 5");
});

test("recognizes superscripts in a^2 + b^2 = c^2", () => {
	const strokes: Stroke[] = [
		...place("a", 20, 80, 44, 56, 0, 1),
		...place("2", 68, 52, 24, 34, 0, 0.5),
		...place("+", 108, 90, 34, 34, 0, 1),
		...place("b", 158, 74, 42, 62, 0, 1),
		...place("2", 204, 50, 24, 34, 0, 0.5),
		...place("=", 244, 94, 40, 24, 0, 1),
		...place("c", 300, 82, 40, 52, 0, 1),
		...place("2", 344, 52, 24, 34, 0, 0.5),
	];
	const res = recognizeStrokes(strokes);
	assert.equal(res.latex, "a^{2} + b^{2} = c^{2}");
});

test("recognizes subscripts in a_1 + a_2", () => {
	const strokes: Stroke[] = [
		...place("a", 20, 60, 44, 58, 0, 1),
		...place("1", 72, 102, 14, 32, 0, 0.5),
		...place("+", 106, 72, 34, 34, 0, 1),
		...place("a", 156, 60, 44, 58, 0, 1),
		...place("2", 206, 102, 24, 32, 0, 0.5),
	];
	const res = recognizeStrokes(strokes);
	assert.equal(res.latex, "a_{1} + a_{2}");
});

test("recognizes fractions like (a + b) / c", () => {
	const strokes: Stroke[] = [
		...place("a", 40, 30, 36, 46, 0, 1),
		...place("+", 92, 36, 30, 32, 0, 1),
		...place("b", 138, 24, 36, 52, 0, 1),
		{ points: [[28, 96], [190, 96]] },
		...place("c", 90, 114, 38, 48, 0, 1),
	];
	const res = recognizeStrokes(strokes);
	assert.equal(res.latex, "\\frac{a + b}{c}");
});

test("recognizes 1-stroke and 2-stroke square roots", () => {
	const oneStrokeSqrt: Stroke[] = [
		...place("\\sqrt", 20, 40, 150, 90, 0, 0),
		...place("x", 72, 68, 36, 46, 0, 1),
		...place("+", 114, 74, 24, 26, 0, 1),
		...place("1", 148, 66, 14, 48, 0, 0.5),
	];
	assert.equal(recognizeStrokes(oneStrokeSqrt).latex, "\\sqrt{x + 1}");

	const twoStrokeSqrt: Stroke[] = [
		...place("\\sqrt", 20, 40, 150, 90, 2, 0),
		...place("x", 84, 68, 36, 46, 0, 1),
	];
	assert.equal(recognizeStrokes(twoStrokeSqrt).latex, "\\sqrt{x}");
});

test("recognizes integral and summation limits", () => {
	const integral: Stroke[] = [
		...place("\\int", 30, 40, 36, 110, 0, 1),
		...place("0", 52, 142, 22, 28, 0, 0.5),
		...place("1", 62, 22, 12, 28, 0, 0.5),
		...place("x", 104, 72, 40, 50, 0, 1),
	];
	assert.equal(recognizeStrokes(integral).latex, "\\int_{0}^{1} x");

	const sum: Stroke[] = [
		...place("\\Sigma", 30, 60, 54, 68, 0, 1),
		...place("i", 34, 142, 12, 28, 0, 0.5),
		...place("=", 50, 150, 20, 14, 0, 0.5),
		...place("1", 76, 142, 10, 28, 0, 0.5),
		...place("n", 46, 20, 24, 28, 0, 0.5),
		...place("i", 104, 72, 16, 52, 0, 0.5),
	];
	assert.equal(recognizeStrokes(sum).latex, "\\Sigma_{i = 1}^{n} i");
});

test("disambiguates x vs times between digits and supports candidate swap", () => {
	const mult: Stroke[] = [
		...place("2", 20, 50, 42, 60, 0, 1),
		...place("x", 76, 62, 34, 34, 0, 1),
		...place("3", 124, 50, 42, 60, 0, 1),
	];
	const res = recognizeStrokes(mult);
	assert.equal(res.latex, "2 \\times 3");

	// Swapping candidate back to `x` works deterministically
	res.tokens[1].latex = "x";
	res.tokens[1].kind = "letter";
	assert.equal(rebuildLatexFromTokens(res.tokens), "2x3");
});

test("recognizes negative exponents, Greek equations, and function ligatures", () => {
	const expNeg: Stroke[] = [
		...place("e", 20, 80, 44, 52, 0, 1),
		{ points: [[72, 66], [96, 66]] },
		...place("x", 104, 48, 28, 34, 0, 0.5),
	];
	assert.equal(recognizeStrokes(expNeg).latex, "e^{-x}");

	const greek: Stroke[] = [
		...place("\\alpha", 20, 60, 48, 44, 0, 1),
		...place("+", 82, 64, 34, 34, 0, 1),
		...place("\\beta", 130, 50, 38, 60, 0, 1),
		...place("=", 186, 70, 40, 24, 0, 1),
		...place("\\gamma", 244, 56, 40, 56, 0, 1),
	];
	assert.equal(recognizeStrokes(greek).latex, "\\alpha + \\beta = \\gamma");

	const trig: Stroke[] = [
		...place("s", 20, 60, 34, 50, 0, 0.8),
		...place("i", 64, 52, 14, 58, 0, 0.4),
		...place("n", 90, 60, 38, 50, 0, 0.8),
		...place("(", 140, 46, 22, 74, 0, 0.5),
		...place("x", 172, 60, 40, 50, 0, 0.8),
		...place(")", 224, 46, 22, 74, 0, 0.5),
	];
	assert.equal(recognizeStrokes(trig).latex, "\\sin(x)");
});
