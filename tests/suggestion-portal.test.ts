import assert from "node:assert/strict";
import test from "node:test";
import { mapFrameBounds } from "../src/suggestion-portal";
import { statisticsMatches } from "../src/statistics-formulas";

test("maps a field out of a zoomed Canvas editor iframe", () => {
	const frame = { left: 310, top: 155, width: 390, height: 260 } as DOMRect;
	assert.deepEqual(mapFrameBounds({ left: 10, top: 20, bottom: 40 }, frame, 600, 400, 2, 2), {
		left: 317.8, top: 169.3, bottom: 182.3,
	});
});

test("cor puts the two Pearson coefficients first", () => {
	assert.deepEqual(statisticsMatches("cor").slice(0, 2).map(({ id }) => id), ["pearson", "populationcorrelation"]);
});
