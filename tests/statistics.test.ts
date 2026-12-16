import assert from "node:assert/strict";
import test from "node:test";
import { searchOfflineFormulas } from "../src/formula-search";
import { toMathJaxLatex } from "../src/mathjax-compat";
import { isDirectStatisticsQuery, statisticsMatches, STATISTICS_COMMANDS, STATISTICS_FORMULAS } from "../src/statistics-formulas";

test("statistics names and aliases share the same entries as the formula library", () => {
	assert.equal(STATISTICS_COMMANDS.size, STATISTICS_FORMULAS.filter(({ id }) => id !== "squareroot").reduce((total, entry) => total + entry.aliases.length + 1, 0));
	for (const entry of STATISTICS_FORMULAS) {
		if (entry.id === "squareroot") continue;
		assert.match(entry.command, /^[a-z]+$/);
		assert.equal(STATISTICS_COMMANDS.get(entry.command), entry.latex);
		assert.equal(toMathJaxLatex("\\" + entry.command), entry.latex);
		assert.ok(searchOfflineFormulas(entry.command, 100).some((result) => result.id === entry.id));
	}
	assert.equal(STATISTICS_COMMANDS.get("correlationcoefficient"), STATISTICS_COMMANDS.get("correlation"));
	assert.equal(searchOfflineFormulas("covariance")[0].name, "Sample covariance");
	assert.equal(searchOfflineFormulas("semi-variance")[0].id, "semivariance");
});

test("in-equation statistics search accepts spaces and hyphens and ranks exact matches first", () => {
	assert.equal(statisticsMatches("")[0]?.id, "mean");
	assert.equal(statisticsMatches("mean")[0]?.id, "mean");
	assert.deepEqual(statisticsMatches("standard deviation").slice(0, 2).map(({ id }) => id), ["populationstdev", "std-dev"]);
	assert.equal(statisticsMatches("semi-variance")[0]?.id, "semivariance");
	assert.equal(statisticsMatches("covariance")[0]?.command, "covariance");
	for (const standard of ["alpha", "frac"]) {
		assert.equal(statisticsMatches(standard).length, 0, standard);
	}
});

test("both statistics search surfaces prioritize variants and retain exact matches", () => {
	assert.equal(STATISTICS_FORMULAS.filter(({ topic }) => topic === "Probability & Statistics").length, 196);
	assert.equal(new Set(STATISTICS_FORMULAS.map(({ id }) => id)).size, 210);
	for (const lookup of [statisticsMatches, searchOfflineFormulas]) {
		for (const query of ["standard deviation", "std dev", "stdev"]) {
			const [population, sample] = lookup(query);
			assert.equal(population?.id, "populationstdev");
			assert.match(population?.latex ?? "", /\\frac\{1\}\{N\}/);
			assert.equal(sample?.id, "std-dev");
			assert.match(sample?.latex ?? "", /\\frac\{1\}\{n-1\}/);
		}
		assert.equal(lookup("sample standard deviation")[0]?.id, "std-dev");
		assert.equal(lookup("population standard deviation")[0]?.id, "populationstdev");
		for (const query of ["correlation", "correlation coefficient", "Pearson correlation"]) {
			assert.deepEqual(lookup(query).slice(0, 2).map(({ id }) => id), ["pearson", "populationcorrelation"]);
		}
		assert.equal(lookup("semi deviation")[0]?.id, "meansemideviation");
		assert.equal(lookup("Spearman")[0]?.id, "spearman");
	}
});

test("probability operations are ranked for the equation autocomplete and library", () => {
	for (const lookup of [statisticsMatches, searchOfflineFormulas]) {
		assert.equal(lookup("probability")[0]?.id, "equallylikely");
		assert.equal(lookup("and probability")[0]?.id, "multiplicationrule");
		assert.equal(lookup("or-probability")[0]?.id, "additionrule");
		assert.equal(lookup("marginal probability")[0]?.id, "marginalprobability");
		assert.equal(lookup("conditional probability")[0]?.id, "conditionalprobability");
		assert.deepEqual(lookup("at least one").slice(0, 2).map(({ id }) => id), ["independentatleastone", "binomialatleastone"]);
		assert.deepEqual(lookup("binomial").slice(0, 3).map(({ id }) => id), ["binomialprobability", "binomialcdf", "binomialatleast"]);
		assert.deepEqual(lookup("odds").slice(0, 2).map(({ id }) => id), ["oddsfromprobability", "probabilityfromodds"]);
	}
	assert.equal(isDirectStatisticsQuery("aT-Least ONE"), true);
	assert.equal(isDirectStatisticsQuery("cup"), false);
});

test("letter bars preserve their case from autocomplete to Reading View", () => {
	for (const name of ["x", "X", "y", "Y"]) {
		const command = name + "bar";
		const latex = `\\bar{${name}}`;
		assert.equal(statisticsMatches(command)[0]?.latex, latex);
		assert.equal(searchOfflineFormulas("\\" + command)[0]?.latex, latex);
		assert.equal(toMathJaxLatex("\\" + command), latex);
	}
});

test("not equal is searchable as a symbol, name and LaTeX command", () => {
	for (const spelling of ["neq", "ne", "notequal", "not equal to", "≠", "!="]) {
		assert.equal(statisticsMatches(spelling)[0]?.latex, String.raw`\neq`);
		assert.equal(searchOfflineFormulas(spelling)[0]?.latex, String.raw`\neq`);
	}
	assert.equal(toMathJaxLatex(String.raw`x\notequal y`), String.raw`x\neq y`);
	assert.equal(toMathJaxLatex(String.raw`x\ne y`), String.raw`x\neq y`);
});


test("square root is searchable without rewriting native LaTeX radicals", () => {
	for (const spelling of ["√", "square root", "under root", "root", "radical", String.raw`\sqrt`]) {
		assert.equal(statisticsMatches(spelling)[0]?.id, "squareroot");
		assert.equal(searchOfflineFormulas(spelling)[0]?.latex, String.raw`\sqrt{x}`);
	}
	assert.equal(toMathJaxLatex(String.raw`\sqrt{25}+\sqrt[3]{8}`), String.raw`\sqrt{25}+\sqrt[3]{8}`);
});

test("counting and probability notations are available in both insertion surfaces", () => {
	const expected: Record<string, string> = {
		"nPr": "permutations",
		"nCr": "combinations",
		"n!": "factorial",
		"!": "factorialsymbol",
		"permutations with repetition": "permutationswithrepetition",
		"permutation without replacement": "permutations",
		"combinations with repetition": "combinationswithrepetition",
		"combinations without replacement": "combinations",
		"permutations of multiset": "permutationswithidenticalitems",
		"circular permutation": "circularpermutations",
		"fundamental counting principle": "countingrule",
		"n choose r": "binomialcoefficient",
		"∪": "union",
		"∩": "intersection",
		"Aᶜ": "complement",
		"|": "given",
		"Ω": "samplespace",
		"∅": "emptyset",
		"P(A)": "probabilitynotation",
		"P(A | B)": "conditionalnotation",
	};
	for (const lookup of [statisticsMatches, searchOfflineFormulas]) {
		for (const [query, id] of Object.entries(expected)) {
			assert.equal(lookup(query)[0]?.id, id, query);
		}
		assert.deepEqual(lookup("permutations").slice(0, 2).map(({ id }) => id), ["permutations", "permutationswithrepetition"]);
		assert.deepEqual(lookup("combinations").slice(0, 2).map(({ id }) => id), ["combinations", "combinationswithrepetition"]);
	}
	assert.equal(toMathJaxLatex("\\nprsymbol+\\ncrsymbol"), "{}_nP_r+{}_nC_r");
	const nativeLatex = "P(A\\mid B)+P(A\\cup B)+P(A\\cap B)";
	assert.equal(toMathJaxLatex(nativeLatex), nativeLatex);
});

test("n choose k resolves directly to the stacked coefficient", () => {
	for (const lookup of [statisticsMatches, searchOfflineFormulas]) {
		for (const spelling of ["n choose k", "/n choose k", "nchoosek", "binomial coefficient"]) {
			assert.equal(lookup(spelling)[0]?.latex, "\\binom{n}{k}");
		}
	}
});

test("a line-free stack is discoverable without rewriting the native atop operator", () => {
	for (const lookup of [statisticsMatches, searchOfflineFormulas]) {
		for (const spelling of ["stack", "stack without line", "top bottom", "\\atop"]) {
			assert.equal(lookup(spelling)[0]?.latex, "\\genfrac{}{}{0pt}{}{a}{b}");
		}
	}
	const nativeAtop = "{a \\atop b}";
	assert.equal(toMathJaxLatex(nativeAtop), nativeAtop);
});
