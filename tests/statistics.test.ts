import assert from "node:assert/strict";
import test from "node:test";
import { searchOfflineFormulas } from "../src/formula-search";
import { toMathJaxLatex } from "../src/mathjax-compat";
import { statisticsMatches, STATISTICS_COMMANDS, STATISTICS_FORMULAS } from "../src/statistics-formulas";

test("statistics names and aliases share the same entries as the formula library", () => {
	assert.equal(STATISTICS_COMMANDS.size, STATISTICS_FORMULAS.reduce((total, entry) => total + entry.aliases.length + 1, 0));
	for (const entry of STATISTICS_FORMULAS) {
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
	assert.equal(statisticsMatches("standard deviation")[0]?.id, "std-dev");
	assert.equal(statisticsMatches("semi-variance")[0]?.id, "semivariance");
	assert.equal(statisticsMatches("covariance")[0]?.command, "covariance");
	for (const standard of ["alpha", "frac", "sqrt", "sum"]) {
		assert.equal(statisticsMatches(standard).length, 0, standard);
	}
});
