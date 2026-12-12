import assert from "node:assert/strict";
import test from "node:test";
import { searchOfflineFormulas } from "../src/formula-search";
import { toMathJaxLatex } from "../src/mathjax-compat";
import { STATISTICS_COMMANDS, STATISTICS_FORMULAS } from "../src/statistics-formulas";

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
