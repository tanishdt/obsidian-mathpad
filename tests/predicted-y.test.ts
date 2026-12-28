import assert from "node:assert/strict";
import test from "node:test";
import { convertLatexToMarkup, validateLatex } from "mathlive/ssr";
import { searchOfflineFormulas } from "../src/formula-search";
import { statisticsMatches } from "../src/statistics-formulas";
import { toMathJaxLatex } from "../src/mathjax-compat";
import { formulaSlashSuggestions, insertFormulaSlash } from "../src/formula-slash";
import { insertPredictedY } from "../src/predicted-y";

test("standalone predicted y is directly searchable and distinct from mean y", () => {
	for (const lookup of [statisticsMatches, searchOfflineFormulas]) {
		for (const query of ["yhat", "y hat", "y-hat", "ŷ", "ŷ", String.raw`\hat{y}`, "predicted y", "fitted y"]) {
			assert.equal(lookup(query)[0]?.latex, String.raw`\hat{y}`, query);
		}
		for (const query of ["Yhat", "Ŷ", "Ŷ", String.raw`\hat{Y}`, "uppercase y hat"]) {
			assert.equal(lookup(query)[0]?.latex, String.raw`\hat{Y}`, query);
		}
		assert.equal(lookup("ȳ")[0]?.latex, String.raw`\bar{y}`);
		assert.equal(lookup("y bar")[0]?.latex, String.raw`\bar{y}`);
	}
	assert.equal(toMathJaxLatex(String.raw`\yhat+\Yhat+\ybar`), String.raw`\hat{y}+\hat{Y}+\bar{y}`);
	assert.equal(toMathJaxLatex(String.raw`\hat{y}`), String.raw`\hat{y}`);
});

test("render and insert predicted y via formula slash", () => {
	const latex = formulaSlashSuggestions("formula predicted y")[0]?.latex ?? "";
	assert.equal(latex, String.raw`\hat{y}`);
	assert.deepEqual(validateLatex(latex), []);
	assert.ok(convertLatexToMarkup(latex).includes("ML__"));
	let result = "";
	insertFormulaSlash({ replaceRange: (value) => { result = value; }, setCursor: () => {} }, { line: 0, ch: 0 }, { line: 0, ch: 5 }, latex);
	assert.equal(result, String.raw`$\hat{y}$`);
});

test("equation toolbar uses native MathLive insertion at the current selection", () => {
	let inserted = "", focused = false;
	insertPredictedY({
		insert: (latex, options) => {
			inserted = latex;
			assert.equal(options?.format, "latex");
			assert.equal(options?.insertionMode, "replaceSelection");
			assert.equal(options?.selectionMode, "after");
			return true;
		},
		focus: () => { focused = true; },
	});
	assert.equal(inserted, String.raw`\hat{y}`);
	assert.equal(focused, true);
});
