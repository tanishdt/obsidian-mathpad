import assert from "node:assert/strict";
import test from "node:test";
import { validateLatex, convertLatexToMarkup } from "mathlive/ssr";
import { hasFormulaPickerDescription, STATISTICS_FORMULAS, statisticsMatches } from "../src/statistics-formulas";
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

test("forecast error variance and standard error use explicit SEE notation, distinct units and discoverable insertion labels", () => {
	const variance = STATISTICS_FORMULAS.find(({ id }) => id === "regressionforecastvariance");
	const standard = STATISTICS_FORMULAS.find(({ id }) => id === "regressionforecastse");
	assert.ok(variance && standard);
	assert.equal(variance.name, "Forecast error variance (s_f²)");
	assert.equal(standard.name, "Standard error of forecast (s_f)");
	assert.equal(variance.latex, String.raw`s_f^2=\mathrm{SEE}^2\left[1+\frac1n+\frac{(X_0-\bar X)^2}{\sum_{i=1}^{n}(X_i-\bar X)^2}\right]`);
	assert.equal(standard.latex, String.raw`s_f=\mathrm{SEE}\sqrt{1+\frac1n+\frac{(X_0-\bar X)^2}{\sum_{i=1}^{n}(X_i-\bar X)^2}}`);
	assert.match(variance.description, /Squared forecast error uncertainty/);
	assert.match(standard.description, /Square root of forecast error variance; multiply by critical t/);
	assert.equal(STATISTICS_FORMULAS.filter(({ id }) => id === variance.id || id === standard.id).length, 2);
	const expected = {
		"forecast error variance": variance.id,
		"standard error of forecast": standard.id,
		"sf": standard.id,
		"s_f": standard.id,
		"sf squared": variance.id,
		"s_f²": variance.id,
		"sf2": variance.id,
		"SEE regression prediction": variance.id,
		"forecast standard error": standard.id,
		"prediction standard error": standard.id,
		"forecastvariance": variance.id,
		"predictionvariance": variance.id,
	};
	for (const [query, id] of Object.entries(expected)) {
		assert.equal(statisticsMatches(query)[0]?.id, id, query);
		assert.equal(searchOfflineFormulas(query)[0]?.id, id, query);
		assert.equal(formulaSlashSuggestions("formula " + query)[0]?.id, id, query);
	}
	for (const id of [variance.id, standard.id]) {
		const formula = STATISTICS_FORMULAS.find((entry) => entry.id === id);
		assert.ok(formula);
		assert.deepEqual(validateLatex(formula.latex), []);
		assert.ok(convertLatexToMarkup(formula.latex).includes("ML__"));
		assert.equal(toMathJaxLatex("\\" + formula.command), formula.latex);
		assert.ok(statisticsMatches("SEE regression prediction").some((entry) => entry.id === id));
	}
	// Do not rewrite the legacy native TeX sans-serif font switch when rendering saved equations.
	assert.equal(toMathJaxLatex(String.raw`{\sf ABC}`), String.raw`{\sf ABC}`);
	assert.equal(toMathJaxLatex(String.raw`\sfsymbol`), "s_f");
	assert.equal(toMathJaxLatex(String.raw`\Yhat`), String.raw`\hat{Y}`);
	const n = 5, x0 = 8, xBar = 4, sxx = 40, see = 2;
	const leverage = 1 + 1 / n + (x0 - xBar) ** 2 / sxx;
	const varError = see ** 2 * leverage;
	const seForecast = see * Math.sqrt(leverage);
	assert.ok(Math.abs(varError - 6.4) < 1e-12);
	assert.ok(Math.abs(seForecast ** 2 - varError) < 1e-12);
	assert.ok(Math.abs(seForecast - Math.sqrt(varError)) < 1e-12);
});

test("all three log regression models have discoverable English names and unique editable equations", () => {
	const forms = [
		{ id: "loglinregression", latex: String.raw`\ln Y=b_0+b_1X+\epsilon`, name: "Log-linear model (log Y, linear X)", aliases: ["log-linear model", "log linear", "log-lin model", "log-linear regression", "Log-linear regression (semi-log)", "loglinregression"], meaning: /1-unit increase in X changes fitted Y by approximately 100b₁%/ },
		{ id: "linlogregression", latex: String.raw`Y=b_0+b_1\ln X+\epsilon`, name: "Lin-log model (linear Y, log X)", aliases: ["lin-log model", "lin log", "linear-log model", "linear-log regression", "Linear-log regression (semi-log)", "linlogregression"], meaning: /1% increase in X changes fitted Y by approximately 0.01b₁ units/ },
		{ id: "loglogregression", latex: String.raw`\ln Y=b_0+b_1\ln X+\epsilon`, name: "Log-log model (log Y, log X)", aliases: ["log-log model", "log log", "log-log regression", "elasticity regression", "Log-log regression (elasticity)", "loglogregression"], meaning: /1% increase in X changes fitted Y by approximately b₁%/ },
	];
	for (const form of forms) {
		const entries = STATISTICS_FORMULAS.filter(({ id }) => id === form.id);
		assert.equal(entries.length, 1);
		const entry = entries[0];
		assert.equal(entry.latex, form.latex);
		assert.equal(entry.name, form.name);
		assert.match(entry.description, form.meaning);
		assert.ok(hasFormulaPickerDescription(entry.id));
		for (const alias of form.aliases) {
			assert.equal(statisticsMatches(alias)[0]?.id, entry.id, alias);
			assert.equal(searchOfflineFormulas(alias)[0]?.id, entry.id, alias);
			assert.equal(formulaSlashSuggestions("formula " + alias)[0]?.id, entry.id, alias);
		}
		assert.deepEqual(validateLatex(entry.latex), []);
		assert.ok(convertLatexToMarkup(entry.latex).includes("ML__"));
		assert.equal(toMathJaxLatex("\\" + entry.command), entry.latex);
	}
	for (const alias of ["log models", "regression log models", "regression functional forms"]) {
		const ids = forms.map(({ id }) => id);
		assert.deepEqual(statisticsMatches(alias).slice(0, 3).map(({ id }) => id), ids);
		assert.deepEqual(formulaSlashSuggestions("formula " + alias).slice(0, 3).map(({ id }) => id), ids);
	}
	assert.equal(toMathJaxLatex(String.raw`\ln X+\log Y`), String.raw`\ln X+\log Y`);
	assert.equal(toMathJaxLatex(String.raw`\loglinearmodel`), forms[0].latex);
	assert.equal(toMathJaxLatex(String.raw`\linlogmodel`), forms[1].latex);
	assert.equal(toMathJaxLatex(String.raw`\loglogmodel`), forms[2].latex);
	assert.ok(hasFormulaPickerDescription("regressionforecastvariance"));
	assert.ok(hasFormulaPickerDescription("regressionforecastse"));
	assert.equal(hasFormulaPickerDescription("yhat"), false);
});
