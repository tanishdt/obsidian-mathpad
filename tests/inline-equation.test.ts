import { strict as assert } from "node:assert";
import { test } from "node:test";
import { EQUATION_COMMANDS, matchEquationTrigger } from "../src/equation";
import { parseMathSelection } from "../src/math-parsing";

test("inline command is offered inside prose and narrows from partial input", () => {
	const lead = "Probability is ";
	for (const suffix of ["/eq", "/equation i", "/equation inline"]) {
		const match = matchEquationTrigger(lead + suffix);
		assert.equal(match?.start, lead.length);
		assert.ok(EQUATION_COMMANDS.filter((entry) => entry.name.startsWith(match?.query ?? "")).some((entry) => entry.mode === "inline"));
	}
	assert.equal(matchEquationTrigger(lead + "/equation nonsense"), null);
	assert.equal(matchEquationTrigger("https://example.test/equation"), null);
});

test("inline insertion replaces the command only, preserving surrounding note text", () => {
	const before = "Probability is /equation inline";
	const after = " for event A.";
	const match = matchEquationTrigger(before);
	assert.ok(match);
	const render = parseMathSelection("", true).resultRenderTemplate;
	assert.equal(before.slice(0, match.start) + render("P(A)=0.3") + after, "Probability is $P(A)=0.3$ for event A.");
	assert.equal(render(""), "");
	assert.equal(parseMathSelection("", false).resultRenderTemplate("x"), "$$x$$");
});
