import assert from "node:assert/strict";
import test from "node:test";
import { textToLatex } from "../src/text-to-latex";

const cases: Array<[string, string]> = [
	["change in y / change in x", "\\frac{\\Delta y}{\\Delta x}"],
	["Change in v over change in t", "\\frac{\\Delta v}{\\Delta t}"],
	["(a+b)/(c+d)", "\\frac{a+b}{c+d}"],
	["a + b/c", "a+\\frac{b}{c}"],
	["2x/3y", "\\frac{2x}{3y}"],
	["x/y/z", "\\frac{\\frac{x}{y}}{z}"],
	["((a+b)/c)^2", "\\left(\\frac{a+b}{c}\\right)^{2}"],
	["(a+b)^2/c", "\\frac{(a+b)^{2}}{c}"],
	["-b/(2a)", "-\\frac{b}{2a}"],
	["a/-b", "\\frac{a}{-b}"],
	["x^2 + 3x - 4 = 0", "x^{2}+3x-4=0"],
	["x^(n+1)", "x^{n+1}"],
	["e^-x", "e^{-x}"],
	["x_1 + x_(i+1)", "x_{1}+x_{i+1}"],
	["x squared plus y cubed", "x^{2}+y^{3}"],
	["sqrt(x+1)", "\\sqrt{x+1}"],
	["sqrt x", "\\sqrt{x}"],
	["sqrt((a+b)/2)", "\\sqrt{\\frac{a+b}{2}}"],
	["cbrt(8)", "\\sqrt[3]{8}"],
	["abs(x-1)", "\\left|x-1\\right|"],
	["alpha + beta = Gamma", "\\alpha+\\beta=\\Gamma"],
	["2 pi r", "2\\pi r"],
	["sinx + cos(2x)", "\\sin x+\\cos(2x)"],
	["sin^2 x", "\\sin^{2}x"],
	["sum_(i=1)^n i", "\\sum_{i=1}^{n}i"],
	["lim_(x->0) sin(x)/x", "\\lim_{x\\to 0}\\frac{\\sin(x)}{x}"],
	["integral_0^1 x dx", "\\int_{0}^{1}x\\,\\mathrm{d}x"],
	["a <= b >= c != d", "a\\le b\\ge c\\ne d"],
	["x +- y", "x\\pm y"],
	["a*b", "a\\cdot b"],
	["x -> infinity", "x\\to \\infty"],
	["n!", "n!"],
	["[a+b]/[c]", "\\frac{[a+b]}{[c]}"],
	["{1,2}", "\\{1,2\\}"],
	['"speed" = d/t', "\\text{speed}=\\frac{d}{t}"],
	["(1 + (2 + 3)/4)", "\\left(1+\\frac{2+3}{4}\\right)"],
	["x/", "x/"],
	["x^", "x"],
	["(a+b", "(a+b)"],
	["", ""],
	["\\frac{a}{b}", "\\frac{a}{b}"],
];

for (const [input, expected] of cases) {
	test(`textToLatex: ${JSON.stringify(input)}`, () => {
		assert.equal(textToLatex(input), expected);
	});
}

test("a spaced term after a numeric denominator stays outside the fraction", () => {
	assert.equal(textToLatex("1/2 m v^2"), "\\frac{1}{2}mv^{2}");
	assert.equal(textToLatex("1/2mv^2"), "\\frac{1}{2mv^{2}}");
	assert.equal(textToLatex("2x/3y"), "\\frac{2x}{3y}");
});
