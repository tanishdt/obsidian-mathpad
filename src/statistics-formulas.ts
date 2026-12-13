import type { FormulaEntry } from "./formula-search";

const raw = String.raw;
type StatsFormula = FormulaEntry & { command: string; aliases: readonly string[] };

function entry(command: string, name: string, latex: string, description: string, aliases: string[] = [], id = command): StatsFormula {
	return { id, command, name, topic: "Probability & Statistics", latex, description, aliases, keywords: [command, ...aliases].join(" ") };
}

export const STATISTICS_FORMULAS: readonly StatsFormula[] = [
	entry("mean", "Arithmetic mean", raw`\bar x=\frac{1}{n}\sum_{i=1}^{n}x_i`, "Sum of observations divided by the number of observations.", ["arithmeticmean", "average"]),
	entry("weightedmean", "Weighted mean", raw`\bar x_w=\frac{\sum_{i=1}^n w_i x_i}{\sum_{i=1}^n w_i}`, "The weights need not sum to one. Their sum must be nonzero."),
	entry("geometricmean", "Geometric mean", raw`G=\left(\prod_{i=1}^n x_i\right)^{1/n}`, "For positive observations. For returns, use 1 + each return, then subtract 1 from their geometric mean.", ["geomean"]),
	entry("harmonicmean", "Harmonic mean", raw`H=\frac{n}{\sum_{i=1}^n 1/x_i}`, "For positive observations, often used to average comparable rates.", ["harmean"]),
	entry("median", "Median", raw`\operatorname{Median}(x)=\begin{cases}x_{((n+1)/2)},&n\text{ odd}\\ \frac{x_{(n/2)}+x_{(n/2+1)}}{2},&n\text{ even}\end{cases}`, "Sort the data first; parentheses in the subscripts denote sorted positions."),
	entry("mode", "Mode", raw`\operatorname{Mode}(x)=\operatorname*{arg\,max}_{a}\sum_{i=1}^n\mathbf{1}_{\{x_i=a\}}`, "The observation or observations having the highest frequency.", ["statmode"]),
	entry("range", "Range", raw`\operatorname{Range}(x)=x_{(n)}-x_{(1)}`, "Maximum minus minimum."),
	entry("iqr", "Interquartile range", raw`\operatorname{IQR}=Q_3-Q_1`, "Third quartile minus first quartile.", ["interquartilerange"]),
	entry("quantile", "Empirical quantile (nearest rank)", raw`Q(p)=x_{(\lceil np\rceil)},\quad 0<p\leq 1`, "Nearest-rank convention; other percentile conventions interpolate.", ["percentile"]),
	entry("variance", "Sample variance", raw`s_x^2=\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)^2`, "Sample estimate, with n−1 degrees of freedom (n > 1).", ["samplevariance"]),
	entry("populationvariance", "Population variance", raw`\sigma_x^2=\frac{1}{N}\sum_{i=1}^N(x_i-\mu_x)^2`, "Variance of a finite population, divided by N.", ["popvariance"]),
	entry("standarddeviation", "Sample standard deviation", raw`s_x=\sqrt{\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)^2}`, "Square root of sample variance.", ["stdev", "samplestdev"], "std-dev"),
	entry("populationstdev", "Population standard deviation", raw`\sigma_x=\sqrt{\frac{1}{N}\sum_{i=1}^N(x_i-\mu_x)^2}`, "Square root of finite population variance.", ["popstdev", "populationstandarddeviation"]),
	entry("mad", "Mean absolute deviation about the mean", raw`\operatorname{MAD}_{\bar x}=\frac{1}{n}\sum_{i=1}^n |x_i-\bar x|`, "Average absolute distance from the arithmetic mean.", ["meanabsolutedeviation"]),
	entry("medianabsolutedeviation", "Median absolute deviation", raw`\operatorname{MAD}_{\tilde x}=\operatorname{Median}_{i}\left|x_i-\tilde x\right|,\quad\tilde x=\operatorname{Median}(x)`, "Median distance from the sample median.", ["medianad"]),
	entry("covariance", "Sample covariance", raw`s_{xy}=\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)(y_i-\bar y)`, "Uses paired observations and an n−1 denominator.", ["samplecovariance", "cov"]),
	entry("populationcovariance", "Population covariance", raw`\operatorname{Cov}(X,Y)=\frac{1}{N}\sum_{i=1}^N(x_i-\mu_x)(y_i-\mu_y)`, "Finite population covariance, divided by N.", ["popcovariance"]),
	entry("correlation", "Pearson correlation coefficient", raw`r=\frac{\sum_{i=1}^n (x_i-\bar x)(y_i-\bar y)}{\sqrt{\sum_{i=1}^n(x_i-\bar x)^2\sum_{i=1}^n(y_i-\bar y)^2}}`, "Linear association. Equivalently, sample covariance divided by the product of sample standard deviations.", ["correlationcoefficient", "pearson", "pearsoncorrelation", "corr"], "pearson"),
	entry("populationcorrelation", "Population correlation coefficient", raw`\rho_{XY}=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}`, "Assumes both standard deviations are nonzero.", ["populationrho"]),
	entry("spearman", "Spearman rank correlation (no ties)", raw`r_s=1-\frac{6\sum_{i=1}^n d_i^2}{n(n^2-1)}`, "For ranks without ties; with ties, compute Pearson correlation of the ranks.", ["rankcorrelation"]),
	entry("semivariance", "Downside semivariance about the mean", raw`SV=\frac{1}{n}\sum_{i=1}^n\min(0,x_i-\bar x)^2`, "All-observations convention: above-mean values contribute zero and the denominator is n.", ["downsidevariance"]),
	entry("targetsemivariance", "Target semivariance", raw`SV_B=\frac{1}{n}\sum_{i=1}^n\min(0,x_i-B)^2`, "B is a chosen target or minimum acceptable return; the denominator includes all observations.", ["downsidetargetvariance"]),
	entry("downsidedeviation", "Target downside deviation", raw`DD_B=\sqrt{\frac{1}{n}\sum_{i=1}^n\min(0,x_i-B)^2}`, "Square root of target semivariance.", ["semideviation"]),
	entry("sampletargetdownsidedeviation", "Sample target downside deviation (n−1)", raw`s_{D,B}=\sqrt{\frac{1}{n-1}\sum_{i=1}^n\min(0,x_i-B)^2}`, "Sample convention with n−1 in the denominator; n includes all observations.", ["targetdownsidedeviation"]),
	entry("betacoefficient", "Beta coefficient", raw`\beta_i=\frac{\operatorname{Cov}(R_i,R_m)}{\operatorname{Var}(R_m)}`, "Asset sensitivity to a market return series; market variance must be nonzero.", ["marketbeta"]),
	entry("coefficientofvariation", "Coefficient of variation", raw`\operatorname{CV}=\frac{s}{\bar x}`, "Relative dispersion for ratio-scale data with a positive mean.", ["variationcoefficient"]),
	entry("zscore", "Z-score standardization", raw`z=\frac{x-\mu}{\sigma}`, "Observation measured in population standard deviations from the mean.", ["standardscore"], "clt"),
	entry("standarderror", "Estimated standard error of the mean", raw`\operatorname{SE}(\bar x)=\frac{s}{\sqrt n}`, "For independent, identically distributed observations.", ["meanstandarderror", "semean"]),
	entry("meanconfidenceinterval", "Confidence interval for a mean (t)", raw`\bar x\pm t_{1-\alpha/2,n-1}\frac{s}{\sqrt n}`, "Two-sided t interval for independent observations, exact for a normal population.", ["tconfidenceinterval"]),
	entry("onesamplet", "One-sample t statistic", raw`t=\frac{\bar x-\mu_0}{s/\sqrt n}`, "Compare a sample mean to a hypothesized mean. Degrees of freedom: n−1.", ["tscore", "tsample"]),
	entry("skewness", "Moment coefficient of skewness", raw`\gamma_1=\frac{\operatorname{E}[(X-\mu)^3]}{\sigma^3}`, "Population standardized third central moment."),
	entry("kurtosis", "Kurtosis", raw`\beta_2=\frac{\operatorname{E}[(X-\mu)^4]}{\sigma^4}`, "Population standardized fourth central moment; a normal distribution has kurtosis 3."),
	entry("excesskurtosis", "Excess kurtosis", raw`\gamma_2=\frac{\operatorname{E}[(X-\mu)^4]}{\sigma^4}-3`, "Kurtosis minus 3, so normal excess kurtosis is zero."),
	entry("expectedvalue", "Expected value (discrete)", raw`\operatorname{E}[X]=\sum_i x_i p_i`, "Sum of outcomes weighted by their probabilities.", ["expectation"]),
	entry("randomvariance", "Variance of a random variable", raw`\operatorname{Var}(X)=\operatorname{E}[X^2]-(\operatorname{E}[X])^2`, "Equivalent to the second central moment."),
	entry("conditionalprobability", "Conditional probability", raw`P(A\mid B)=\frac{P(A\cap B)}{P(B)}`, "Requires P(B) greater than zero."),
	entry("bayesrule", "Bayes’ rule", raw`P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}`, "Update a prior probability using an observed event.", ["bayes"]),
	entry("binomialprobability", "Binomial probability", raw`P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}`, "Probability of k successes in n independent trials with equal success probability.", ["binomialpmf"]),
	entry("poissonprobability", "Poisson probability", raw`P(X=k)=\frac{e^{-\lambda}\lambda^k}{k!}`, "Probability of k events at mean count λ.", ["poissonpmf"]),
	entry("regressionslope", "Simple linear regression slope", raw`\hat\beta_1=\frac{\sum_{i=1}^n(x_i-\bar x)(y_i-\bar y)}{\sum_{i=1}^n(x_i-\bar x)^2}`, "Ordinary least squares with one predictor and an intercept.", ["olsslope"]),
	entry("regressionintercept", "Simple linear regression intercept", raw`\hat\beta_0=\bar y-\hat\beta_1\bar x`, "Intercept of the ordinary least squares line.", ["olsintercept"]),
	entry("rsquared", "Coefficient of determination", raw`R^2=1-\frac{\sum_{i=1}^n(y_i-\hat y_i)^2}{\sum_{i=1}^n(y_i-\bar y)^2}`, "For a nonconstant outcome; in OLS with an intercept, proportion of sample variation explained.", ["coefficientofdetermination"]),
];

export const STATISTICS_COMMANDS: ReadonlyMap<string, string> = new Map(
	STATISTICS_FORMULAS.flatMap(({ command, aliases, latex }) => [command, ...aliases].map((key) => [key, latex] as const)),
);

/** Normalize natural-language lookups the same way as LaTeX shortcut names. */
export function statisticsMatches(query: string): StatsFormula[] {
	const normalized = query.toLowerCase().replace(/[\s-]+/g, "");
	if (!normalized) return [...STATISTICS_FORMULAS];
	const results = STATISTICS_FORMULAS.map((formula) => {
		const names = [formula.command, ...formula.aliases, formula.name.toLowerCase().replace(/[^a-z]/g, "")];
		const score = names.includes(normalized) ? 0
			: names.some((name) => name.startsWith(normalized)) ? 1
			: normalized.length >= 3 && names.some((name) => name.includes(normalized)) ? 2 : Infinity;
		return { formula, score };
	}).filter(({ score }) => Number.isFinite(score));
	return results.sort((a, b) => a.score - b.score).map(({ formula }) => formula);
}
