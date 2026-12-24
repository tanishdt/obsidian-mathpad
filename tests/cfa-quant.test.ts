import assert from "node:assert/strict";
import test from "node:test";
import { convertLatexToMarkup, validateLatex } from "mathlive/ssr";
import { CFA_QUANT_FORMULAS } from "../src/cfa-quant-formulas";
import { searchOfflineFormulas } from "../src/formula-search";
import { statisticsMatches, isDirectStatisticsQuery, STATISTICS_FORMULAS, STATISTICS_COMMANDS } from "../src/statistics-formulas";
import { toMathJaxLatex } from "../src/mathjax-compat";
import { formulaSlashSuggestions, insertFormulaSlash, matchFormulaSlash } from "../src/formula-slash";

test("CFA Quant additions are default shared entries, unique and inserted as native LaTeX", () => {
	assert.ok(CFA_QUANT_FORMULAS.length >= 190);
	assert.equal(new Set(STATISTICS_FORMULAS.map(({ id }) => id)).size, STATISTICS_FORMULAS.length);
	for (const formula of CFA_QUANT_FORMULAS) {
		assert.ok(formula.description && formula.latex && formula.name && formula.topic.startsWith("CFA Quant:"));
		assert.equal(STATISTICS_COMMANDS.get(formula.command), formula.latex);
		assert.equal(toMathJaxLatex("\\" + formula.command), formula.latex);
		assert.ok(searchOfflineFormulas(formula.command, 15).some(({ id }) => id === formula.id), formula.command);
		assert.ok(statisticsMatches(formula.command).some(({ id }) => id === formula.id), formula.command);
		let depth = 0;
		for (const char of formula.latex) {
			if (char === "{") depth++;
			if (char === "}") depth--;
			assert.ok(depth >= 0, formula.command);
		}
		assert.equal(depth, 0, formula.command);
	}
});

test("natural CFA Quant names, prefixes, symbols, slash and backslash converge on the right default", () => {
	const expected = {
		"paired differences": "paireddifferences",
		"paired t": "pairedt",
		"paired-t-test": "pairedt",
		"z test": "onesamplez",
		"two sample t": "pooledttest",
		"Welch": "welcht",
		"left tail": "lefttailedtest",
		"right-tailed test": "righttailedtest",
		"two-tailed test": "twotailedtest",
		"p value": "pvalueleft",
		"CI": "confidenceintervalgeneral",
		"R²": "rsquared",
		"R2": "rsquared",
		"SSR": "regressionssr",
		"SEE": "standarderrorestimate",
		"standard error": "standarderror",
		"linear regression": "simplelinearregressionmodel",
		"regression ANOVA": "regressiondecomposition",
		"forecast standard error": "regressionforecastse",
		"prediction interval": "regressionpredictioninterval",
		"Spearman rank test": "spearmanttest",
		"χ²": "variancechisquaretest",
		"d̄": "pairedmean",
		"MWR": "moneyweightedreturn",
		"TVM": "presentvalue",
		"logistic CDF": "logisticcdf",
		"CAPM": "capmreturn",
		"Monte Carlo": "montecarloexpectation",
	};
	for (const [query, id] of Object.entries(expected)) {
		for (const prefix of ["", "/", "\\", "/formula "]) {
			const typed = prefix + query;
			assert.equal(statisticsMatches(typed)[0]?.id, id, typed);
			assert.equal(searchOfflineFormulas(typed)[0]?.id, id, typed);
		}
	}
	assert.equal(isDirectStatisticsQuery("alpha"), false);
	assert.equal(isDirectStatisticsQuery("frac"), false);
	assert.equal(statisticsMatches("regressionslop").some(({ id }) => id === "regressionslope"), true);
	assert.equal(statisticsMatches("error standard forecast").some(({ id }) => id === "regressionforecastse"), true);
	assert.ok(searchOfflineFormulas("CFA Quant", 300).filter(({ topic }) => topic.startsWith("CFA Quant:")).length >= 190);
});

test("dedicated formula slash trigger is scoped, with exact replacement selection and no bare slash conflicts", () => {
	assert.deepEqual(matchFormulaSlash("note /formula paired t"), { query: "formula paired t", start: 5 });
	assert.deepEqual(matchFormulaSlash("/FOR"), { query: "for", start: 0 });
	assert.deepEqual(matchFormulaSlash("/formula"), { query: "formula", start: 0 });
	for (const value of ["a/b", "/fraction", "/format", "/equation", "x/formula", "`x /formula", "/formula x$"]) assert.equal(matchFormulaSlash(value), null, value);
	const first = formulaSlashSuggestions("formula paired t")[0];
	assert.equal(first?.id, "pairedt");
	assert.ok(first);
	const edits: unknown[] = [];
	const editor = { replaceRange: (...args: unknown[]) => { edits.push(args); }, setCursor: (...args: unknown[]) => { edits.push(args); } };
	const from = { line: 2, ch: 5 }, to = { line: 2, ch: 22 };
	insertFormulaSlash(editor, from, to, first.latex);
	const value = "$" + first.latex + "$";
	assert.deepEqual(edits, [[value, from, to], [{ line: 2, ch: 5 + value.length }]]);
});

test("all CFA Quant additions parse and render via MathLive SSR", () => {
	for (const formula of CFA_QUANT_FORMULAS) {
		assert.deepEqual(validateLatex(formula.latex), [], formula.command);
		assert.ok(convertLatexToMarkup(formula.latex).length > 0, formula.command);
	}
});
