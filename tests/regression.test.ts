import assert from "node:assert/strict";
import test from "node:test";
import { validateLatex, convertLatexToMarkup } from "mathlive/ssr";
import { STATISTICS_FORMULAS, statisticsMatches } from "../src/statistics-formulas";
import { searchOfflineFormulas } from "../src/formula-search";
import { formulaSlashSuggestions, insertFormulaSlash } from "../src/formula-slash";
import { toMathJaxLatex } from "../src/mathjax-compat";

const numberedEquationIds = [
	"simplelinearregressionmodel","cfaregressionresidual","cfaregressionsse","cfaregressionslope",
	"cfaregressionintercept","regressionresidualsumzero","regressionabsoluteerror","regressionhomoscedasticity",
	"regressionrsquaredss","coefficientofdeterminationpearson","regressionslopehypotheses",
	"regressionmsr","regressionmse","regressionfstatistic","regressionseestnote",
	"regressionslopett","cfaregressionslopese","regressionintercepttt","regressioninterceptse",
	"regressionforecasthat","regressionforecastvariance","regressionforecastse","regressionpredictioninterval",
	"loglinregression","linlogregression","loglogregression","capmreturn","capmexpectedexcess","excessreturnsregressioninputs"
];
const supplementalIds = [
	"regressionolsobjective","regressionanovadf","regressionfrsquared","regressionnormality","regressionindependence",
	"regressionheteroskedasticity","regressionserialcorrelation","regressiontcritical","linlogexactchange","loglogexactchange",
	"regressionbacktransform","rawmarketmodel","forecastyhat","fittedyhat","bzerohat","bonehat","regressionresidualsymbol",
	"regressionerrorsymbol","regressionseesymbol","forecastsesymbol","regressioninterceptsesymbol","regressionslopesesymbol","forecastxsymbol"
];

test("every numbered 2027 regression equation and supplemental notation can be rendered and inserted", () => {
	assert.equal(numberedEquationIds.length, 29);
	for (const id of [...numberedEquationIds,...supplementalIds]) {
		const entry = STATISTICS_FORMULAS.find(f => f.id === id);
		assert.ok(entry,id);
		assert.equal(statisticsMatches(entry.command)[0]?.id,id);
		assert.ok(searchOfflineFormulas(entry.command).some(f=>f.id===id));
		assert.deepEqual(validateLatex(entry.latex),[],id);
		assert.ok(convertLatexToMarkup(entry.latex).includes("ML__"),id);
		assert.equal(toMathJaxLatex("\\" + entry.command),entry.latex,id);
		let output = "";
		insertFormulaSlash({replaceRange:value=>{output=value;},setCursor:()=>{}},{line:0,ch:0},{line:0,ch:5},entry.latex);
		assert.equal(output,"$"+toMathJaxLatex(entry.latex)+"$",id);
	}
});
test("regression groups surface essential formulas within the actual slash picker limit",()=>{
	const groups: Record<string,string[]> = {
		"regression coefficients":["cfaregressionslope","cfaregressionintercept","cfaregressionslopese"],
		"regression ANOVA":["regressionslopehypotheses","regressionanovadf","regressionfstatistic","cfaregressionsse"],
		"regression inference":["regressioncoeffinterval","regressionslopett","regressionintercepttt","regressionfstatistic"],
		"regression prediction":["regressionforecasthat","regressionforecastse","regressionpredictioninterval","regressionmeaninterval"],
		"regression assumptions":["regressionnormality","regressionindependence","regressionhomoscedasticity"],
		"regression diagnostics":["regressionheteroskedasticity","regressionserialcorrelation"],
		"regression functional forms":["loglinregression","linlogregression","loglogregression","loglogexactchange"],
		"regression symbols":["yhat","capitalyhat","forecastyhat","bzerohat","bonehat","forecastsesymbol"],
	};
	for(const [query,ids] of Object.entries(groups)){
		const found=formulaSlashSuggestions("formula "+query).map(f=>f.id);
		for(const id of ids) assert.ok(found.includes(id),query+" "+id);
	}
});
test("forecast noise, CAPM distinction and original numerical check examples",()=>{
	const get=(id:string)=>STATISTICS_FORMULAS.find(f=>f.id===id)?.latex ?? "";
	assert.match(get("regressionforecastse"),/1\+\\frac1n/);
	assert.doesNotMatch(get("regressionmeanse"),/1\+\\frac1n/);
	assert.equal(statisticsMatches("marketmodel")[0]?.id,"capmregression");
	assert.equal(statisticsMatches("raw market model")[0]?.id,"rawmarketmodel");
	assert.match(get("capmregression"),/R_i-R_f/);
	assert.doesNotMatch(get("rawmarketmodel"),/R_i-R_f/);
	const n=12,sse=20,ssr=80;
	assert.equal(ssr/(sse/(n-2)),40);
	assert.equal(ssr/(sse+ssr),0.8);
	const margin=2.306*2*Math.sqrt(1.1);
	assert.ok(Math.abs((15-margin)-10.163)<.001);
	assert.ok(Math.abs((15+margin)-19.837)<.001);
	assert.ok(Math.abs((Math.exp(.2)-1)*100-22.14)<.01);
	assert.ok(Math.abs(8*Math.log(1.01)-.0796)<.0001);
	assert.ok(Math.abs((Math.sqrt(1.1)-1)*100-4.88)<.01);
});
