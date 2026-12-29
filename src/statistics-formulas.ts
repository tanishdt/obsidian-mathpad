import { CFA_QUANT_FORMULAS } from "./cfa-quant-formulas";
import { STACK_PREVIEW } from "./stack-template";
import { BINOMIAL_LATEX } from "./binomial-coefficient";
import type { FormulaEntry } from "./formula-search";

const raw = String.raw;
type StatsFormula = FormulaEntry & { command: string; aliases: readonly string[] };

function entry(command: string, name: string, latex: string, description: string, aliases: string[] = [], id = command): StatsFormula {
	return { id, command, name, topic: "Probability & Statistics", latex, description, aliases, keywords: [command, ...aliases].join(" ") };
}

function symbol(command: string, name: string, latex: string, description: string, aliases: string[] = []): StatsFormula {
	return { ...entry(command, name, latex, description, aliases), topic: "Symbols" };
}

export const STATISTICS_FORMULAS: readonly StatsFormula[] = [
	entry("mean", "Arithmetic mean", raw`\bar x=\frac{1}{n}\sum_{i=1}^{n}x_i`, "Sum of observations divided by the number of observations.", ["arithmeticmean", "average"]),
	entry("xbar", "x̄ (lowercase x-bar)", raw`\bar{x}`, "Sample mean symbol for lowercase x.", ["barx", "lowercasexbar"]),
	entry("capitalxbar", "X̄ (uppercase X-bar)", raw`\bar{X}`, "Capital X with a bar.", ["Xbar", "uppercasexbar"]),
	entry("ybar", "ȳ (lowercase y-bar)", raw`\bar{y}`, "Sample mean symbol for lowercase y.", ["bary", "lowercaseybar"]),
	symbol("yhat", "ŷ (predicted y, y-hat)", raw`\hat{y}`, "Predicted or fitted value of lowercase y; different from the sample mean ȳ.", ["haty", "predictedy", "fittedy", "lowercaseyhat", "ywithhat"]),
	symbol("capitalyhat", "Ŷ (predicted Y, uppercase Y-hat)", raw`\hat{Y}`, "Predicted or fitted value of uppercase Y; different from the sample mean Ȳ.", ["Yhat", "uppercaseyhat", "capitalhaty"]),
	symbol("forecastyhat", "Ŷ_f (forecast y-hat)", "\\hat{Y}_f", "Predicted Y for a future or specified X_f.", ["yhatf", "forecasty", "forecastsymbol"]),
	symbol("fittedyhat", "Ŷ_i (fitted y-hat)", "\\hat{Y}_i", "The predicted Y at observation i.", ["yhati", "fittedysymbol"]),
	symbol("bzerohat", "b̂₀ (estimated intercept)", "\\hat{b}_0", "Estimated intercept in simple linear regression.", ["b0hat", "bhat0", "intercepthatsymbol"]),
	symbol("bonehat", "b̂₁ (estimated slope)", "\\hat{b}_1", "Estimated slope in simple linear regression.", ["b1hat", "bhat1", "slopehatsymbol"]),
	symbol("regressionresidualsymbol", "e_i (fitted residual)", "e_i", "Observed Y minus predicted Y.", ["residualsymbol", "residuale"]),
	symbol("regressionerrorsymbol", "ε_i (population error)", "\\epsilon_i", "Unobserved disturbance in the population model.", ["errorsymbol", "epsiloni"]),
	symbol("regressionseesymbol", "s_e (standard error of estimate)", "s_e", "Residual standard error, the square root of regression MSE.", ["seesymbol"]),
	symbol("forecastsesymbol", "s_f (forecast standard error)", "s_f", "Standard error of a future individual prediction, not mean response SE.", ["forecaststandarderrorsymbol", "sfsymbol"]),
	symbol("regressioninterceptsesymbol", "s_b̂₀ (intercept standard error)", "s_{\\hat b_0}", "Estimated standard error of the regression intercept.", ["interceptstandarderrorsymbol", "sebzero"]),
	symbol("regressionslopesesymbol", "s_b̂₁ (slope standard error)", "s_{\\hat b_1}", "Estimated standard error of the regression slope.", ["slopestandarderrorsymbol", "sebone"]),
	symbol("forecastxsymbol", "X_f (predictor forecast input)", "X_f", "Specified value of X for a forecast.", ["forecastx", "xfsymbol"]),
	entry("capitalybar", "Ȳ (uppercase Y-bar)", raw`\bar{Y}`, "Capital Y with a bar.", ["Ybar", "uppercaseybar"]),
	entry("notequal", "≠ (not equal to)", raw`\neq`, "A relation showing two values are not equal.", ["neq", "ne", "notequalto", "unequal"]),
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
	entry("standarddeviation", "Sample standard deviation", raw`s_x=\sqrt{\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)^2}`, "Square root of sample variance.", ["stdev", "samplestdev", "samplestandarddeviation", "samplestddev"], "std-dev"),
	entry("populationstdev", "Population standard deviation", raw`\sigma_x=\sqrt{\frac{1}{N}\sum_{i=1}^N(x_i-\mu_x)^2}`, "Square root of finite population variance.", ["popstdev", "populationstandarddeviation", "populationstddev"]),
	entry("mad", "Mean absolute deviation about the mean", raw`\operatorname{MAD}_{\bar x}=\frac{1}{n}\sum_{i=1}^n |x_i-\bar x|`, "Average absolute distance from the arithmetic mean.", ["meanabsolutedeviation"]),
	entry("medianabsolutedeviation", "Median absolute deviation", raw`\operatorname{MAD}_{\tilde x}=\operatorname{Median}_{i}\left|x_i-\tilde x\right|,\quad\tilde x=\operatorname{Median}(x)`, "Median distance from the sample median.", ["medianad"]),
	entry("covariance", "Sample covariance", raw`s_{xy}=\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)(y_i-\bar y)`, "Uses paired observations and an n−1 denominator.", ["samplecovariance", "cov"]),
	entry("populationcovariance", "Population covariance", raw`\operatorname{Cov}(X,Y)=\frac{1}{N}\sum_{i=1}^N(x_i-\mu_x)(y_i-\mu_y)`, "Finite population covariance, divided by N.", ["popcovariance"]),
	entry("correlation", "Pearson correlation coefficient (sample)", raw`r=\frac{\sum_{i=1}^n (x_i-\bar x)(y_i-\bar y)}{\sqrt{\sum_{i=1}^n(x_i-\bar x)^2\sum_{i=1}^n(y_i-\bar y)^2}}`, "Linear association. Equivalently, sample covariance divided by the product of sample standard deviations.", ["correlationcoefficient", "pearson", "pearsoncorrelation", "corr"], "pearson"),
	entry("populationcorrelation", "Pearson correlation coefficient (population)", raw`\rho_{XY}=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}`, "Assumes both standard deviations are nonzero.", ["populationrho", "pearsonpopulation", "populationpearsoncorrelation"]),
	entry("spearman", "Spearman rank correlation (no ties)", raw`r_s=1-\frac{6\sum_{i=1}^n d_i^2}{n(n^2-1)}`, "For ranks without ties; with ties, compute Pearson correlation of the ranks.", ["rankcorrelation"]),
	entry("semivariance", "Downside semivariance about the mean", raw`SV=\frac{1}{n}\sum_{i=1}^n\min(0,x_i-\bar x)^2`, "All-observations convention: above-mean values contribute zero and the denominator is n.", ["downsidevariance"]),
	entry("targetsemivariance", "Target semivariance", raw`SV_B=\frac{1}{n}\sum_{i=1}^n\min(0,x_i-B)^2`, "B is a chosen target or minimum acceptable return; the denominator includes all observations.", ["downsidetargetvariance"]),
	entry("downsidedeviation", "Target downside deviation (all observations)", raw`DD_B=\sqrt{\frac{1}{n}\sum_{i=1}^n\min(0,x_i-B)^2}`, "Square root of target semivariance.", ["semideviation"]),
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
	// Descriptive statistics and association
	entry("populationmean", "Population mean", raw`\mu=\frac{1}{N}\sum_{i=1}^N x_i`, "Arithmetic mean of the entire finite population."),
	entry("rootmeansquare", "Root mean square (RMS)", raw`x_{\mathrm{RMS}}=\sqrt{\frac{1}{n}\sum_{i=1}^n x_i^2}`, "Quadratic mean; differs from standard deviation unless the mean is zero.", ["rms", "quadraticmean"]),
	entry("trimmedmean", "Symmetric trimmed mean", raw`\bar x_{\mathrm{trim}}=\frac{1}{n-2k}\sum_{i=k+1}^{n-k}x_{(i)}`, "Remove k sorted values from each end, with 2k < n."),
	entry("frequencymean", "Mean from frequency counts", raw`\bar x=\frac{\sum_j f_j x_j}{\sum_j f_j}`, "Use class midpoints as an approximation for grouped intervals.", ["groupedmean"]),
	entry("groupedmedian", "Median of grouped data (interpolated)", raw`\tilde x\approx L+h\frac{n/2-F_{\mathrm{prev}}}{f_{\mathrm{med}}}`, "L and h are the lower boundary and width of the median class; assumes observations are evenly spread in it."),
	entry("quartiledeviation", "Quartile deviation", raw`QD=\frac{Q_3-Q_1}{2}`, "Half of the interquartile range.", ["semiinterquartilerange"]),
	entry("outlierfences", "Tukey outlier fences", raw`L=Q_1-1.5\operatorname{IQR},\quad U=Q_3+1.5\operatorname{IQR}`, "Potential outliers lie below L or above U; these are not automatic exclusions."),
	entry("samplevariancecomputational", "Sample variance (computational form)", raw`s^2=\frac{\sum_i x_i^2-(\sum_i x_i)^2/n}{n-1}`, "Algebraic shortcut; the centered form is numerically safer for nearly equal large values."),
	entry("weightedpopulationvariance", "Weighted population variance", raw`\sigma_w^2=\frac{\sum_i w_i(x_i-\mu_w)^2}{\sum_i w_i}`, "Use nonnegative weights with a positive total; this is not a bias-corrected sample variance."),
	entry("samplezscore", "Sample z-score", raw`z_i=\frac{x_i-\bar x}{s}`, "Standardizes an observation using sample mean and standard deviation; s must be nonzero."),
	entry("robustzscore", "Modified z-score (median and MAD)", raw`M_i=\frac{0.67449(x_i-\tilde x)}{\operatorname{MAD}_{\tilde x}}`, "Requires positive median absolute deviation; the factor provides normal-scale calibration."),
	entry("samplecentralmoment", "Sample central moment of order k", raw`m_k=\frac{1}{n}\sum_{i=1}^n(x_i-\bar x)^k`, "Empirical moment with denominator n, not the bias-corrected variance."),
	entry("pearsonsecondskewness", "Pearson’s second skewness coefficient", raw`S_k=\frac{3(\bar x-\tilde x)}{s}`, "Mean–median measure of skewness; distinct from moment skewness.", ["medianskewness"]),
	entry("meansemideviation", "Downside semi-deviation about the mean", raw`SD_{\bar x}=\sqrt{\frac{1}{n}\sum_{i=1}^n\min(0,x_i-\bar x)^2}`, "All-observations convention: returns above the mean contribute zero.", ["downsidemeansemideviation", "semistandarddeviation"]),
	entry("belowtargetsemideviation", "Target semi-deviation (below-target count)", raw`DD_{B,-}=\sqrt{\frac{1}{n_-}\sum_{i:x_i<B}(x_i-B)^2},\quad n_-=\#\{i:x_i<B\}`, "Conditional convention: divide by the number below target, not by all observations. Undefined when none are below target."),
	entry("uppersemivariance", "Upside semivariance (all observations)", raw`SV^+=\frac{1}{n}\sum_{i=1}^n\max(0,x_i-\bar x)^2`, "Uses only positive deviations in the numerator and all observations in the denominator."),
	entry("spearmanmidranks", "Spearman rank correlation (with ties)", raw`r_s=\operatorname{Corr}\bigl(\operatorname{rank}(X),\operatorname{rank}(Y)\bigr)`, "Assign tied values their average rank. Take Pearson correlation of the ranks.", ["spearmanties", "rankcorrelationties"]),
	entry("kendalltau", "Kendall rank correlation (tau-b)", raw`\tau_b=\frac{C-D}{\sqrt{(C+D+T_x)(C+D+T_y)}}`, "C and D are concordant and discordant pairs; T_x and T_y count pairs tied only on that variable.", ["kendall", "taub"]),
	entry("partialcorrelation", "Partial correlation controlling for Z", raw`r_{XY\cdot Z}=\frac{r_{XY}-r_{XZ}r_{YZ}}{\sqrt{(1-r_{XZ}^2)(1-r_{YZ}^2)}}`, "Correlation after removing the linear effect of a single control variable."),
	entry("pointbiserial", "Point-biserial correlation", raw`r_{pb}=\frac{\bar y_1-\bar y_0}{s_{Y,n}}\sqrt{pq}`, "p and q are group proportions, and s_{Y,n} is the SD of all Y observations using divisor n."),
	entry("phicoefficient", "Phi coefficient (2×2 association)", raw`\phi=\frac{ad-bc}{\sqrt{(a+b)(c+d)(a+c)(b+d)}}`, "Pearson correlation between two binary variables for table rows (a,b) and (c,d)."),
	entry("cramersv", "Cramér’s V", raw`V=\sqrt{\frac{\chi^2}{n\min(r-1,c-1)}}`, "Association between categorical variables in a table with r rows and c columns."),
	entry("coefficientofdeterminationpearson", "Simple regression R² from Pearson r", raw`R^2=r_{XY}^2`, "For simple ordinary least squares with an intercept."),
	entry("correlationttest", "Pearson correlation t test", raw`t=r\sqrt{\frac{n-2}{1-r^2}},\quad \nu=n-2`, "Tests zero population Pearson correlation under independent bivariate normal sampling.", ["pearsoncorrelationtest"]),
	entry("fisherztransform", "Fisher z transform of a correlation", raw`z_r=\frac{1}{2}\ln\!\left(\frac{1+r}{1-r}\right),\quad \operatorname{SE}(z_r)\approx\frac{1}{\sqrt{n-3}}`, "Approximation for independent bivariate normal observations; n > 3 and |r| < 1.", ["fisherz"]),
	entry("correlationconfidenceinterval", "Pearson correlation confidence interval (Fisher)", raw`\tanh\!\left(z_r\pm\frac{z_{1-\alpha/2}}{\sqrt{n-3}}\right)`, "Transform both endpoints back from Fisher z; approximate under bivariate normal sampling.", ["fisherconfidenceinterval"]),
	// Probability and distributions
	entry("equallylikely", "Probability with equally likely outcomes", raw`P(A)=\frac{|A|}{|\Omega|}`, "For a finite sample space with equally likely outcomes; count the outcomes in A and in the sample space.", ["classicalprobability", "samplespaceprobability"]),
	entry("empiricalprobability", "Empirical probability (relative frequency)", raw`\widehat{P}(A)=\frac{n_A}{n}`, "Estimate from n observations, of which n_A show event A.", ["relativefrequencyprobability"]),
	entry("mutuallyexclusive", "Addition rule for mutually exclusive events", raw`P(A\cup B)=P(A)+P(B),\quad A\cap B=\varnothing`, "Disjoint events have no overlap. Do not confuse being disjoint with being independent.", ["disjointevents", "mutuallyexclusiveaddition"]),
	entry("marginalprobability", "Marginal probability from joint probabilities", raw`P(A)=\sum_{i=1}^{k}P(A\cap B_i)`, "Add joint probabilities over an exhaustive, mutually exclusive partition B_i; this is the row or column total in a joint table.", ["marginalization"]),
	entry("neitherprobability", "Probability that neither event occurs", raw`P(A^{\mathrm{c}}\cap B^{\mathrm{c}})=1-P(A\cup B)`, "Complement the event that at least one of A and B occurs (De Morgan’s law).", ["neither", "demorgan"]),
	entry("exactlyone", "Probability that exactly one of two events occurs", raw`P(A\mathbin{\triangle} B)=P(A)+P(B)-2P(A\cap B)`, "Remove outcomes in both events; do not assume the events are independent.", ["exclusiveorprobability", "xorprobability"]),
	entry("independentatleastone", "Probability of at least one independent event", raw`P\!\left(\bigcup_{i=1}^n A_i\right)=1-\prod_{i=1}^n\bigl(1-P(A_i)\bigr)`, "For mutually independent events, subtract the probability that none occur from one.", ["atleastoneevent", "atleastone"]),
	entry("probabilitychainrule", "Probability chain rule (three events)", raw`P(A\cap B\cap C)=P(A)P(B\mid A)P(C\mid A\cap B)`, "Does not assume independence; the conditioning probabilities must be positive.", ["chainruleprobability", "jointchainrule"]),
	entry("threeeventunion", "Addition rule for three events", raw`P(A\cup B\cup C)=P(A)+P(B)+P(C)-P(A\cap B)-P(A\cap C)-P(B\cap C)+P(A\cap B\cap C)`, "Add the individual probabilities, subtract pairwise overlaps, and add back the triple overlap.", ["threeeventaddition", "threeeventinclusionexclusion"]),
	entry("oddsfromprobability", "Odds in favor from probability", raw`\operatorname{Odds}(A)=\frac{P(A)}{1-P(A)}`, "For P(A) < 1. A value of 3 means odds in favor of 3 to 1.", ["probabilitytoodds", "oddsinfavor"]),
	entry("probabilityfromodds", "Probability from odds in favor", raw`P(A)=\frac{a}{a+b}`, "When odds in favor of the event are a to b, with nonnegative counts and a+b > 0.", ["oddstoprobability"]),
	entry("bayesodds", "Bayes’ rule in odds form", raw`\frac{P(A\mid B)}{P(A^{\mathrm{c}}\mid B)}=\frac{P(A)}{P(A^{\mathrm{c}})}\frac{P(B\mid A)}{P(B\mid A^{\mathrm{c}})}`, "Posterior odds equal prior odds times the likelihood ratio; denominators must be positive.", ["posteriorodds", "priorodds"]),
	entry("expectedpayoff", "Expected payoff from scenarios", raw`\operatorname{E}[R]=\sum_{i=1}^n p_i R_i,\quad \sum_{i=1}^n p_i=1`, "Weight each scenario’s payoff or return by its probability.", ["scenarioreturn", "expectedreturn"]),
	entry("scenariovariance", "Variance from scenario probabilities", raw`\operatorname{Var}(R)=\sum_{i=1}^n p_i\bigl(R_i-\operatorname{E}[R]\bigr)^2`, "Variance of the modeled distribution; probability weights sum to one.", ["probabilityweightedvariance", "returnvariance"]),
	entry("scenariocovariance", "Covariance from joint scenario probabilities", raw`\operatorname{Cov}(X,Y)=\sum_{i=1}^n p_i\bigl(x_i-\operatorname{E}[X]\bigr)\bigl(y_i-\operatorname{E}[Y]\bigr)`, "Use common scenarios with probabilities summing to one.", ["jointscenariocovariance", "probabilityweightedcovariance"]),
	entry("probabilitymass", "Discrete probability mass function", raw`p_X(x)=P(X=x),\quad p_X(x)\ge0,\quad\sum_x p_X(x)=1`, "A probability mass function gives the probability of each discrete value.", ["probabilitymassfunction", "discretepmf"]),
	entry("probabilityinterval", "Continuous probability from a PDF or CDF", raw`P(a<X\le b)=\int_a^b f_X(x)\,dx=F_X(b)-F_X(a)`, "For a continuous variable with density f_X. The difference of CDF values also works for any variable with these endpoints.", ["cdfinterval", "areaunderpdf"]),
	entry("cumulativedistribution", "Cumulative distribution function (CDF)", raw`F_X(x)=P(X\le x)`, "The CDF is defined for discrete and continuous random variables; the endpoint is included.", ["cumulativedistributionfunction", "cdf"]),
	entry("binomialcdf", "Binomial cumulative probability (at most k)", raw`P(X\le k)=\sum_{i=0}^{k}\binom{n}{i}p^i(1-p)^{n-i}`, "For a binomial variable X and integer 0 ≤ k ≤ n.", ["binomialatmost", "cumulativebinomial"]),
	entry("binomialatleast", "Binomial probability (at least k)", raw`P(X\ge k)=1-\sum_{i=0}^{k-1}\binom{n}{i}p^i(1-p)^{n-i}`, "For a binomial variable X and integer 1 ≤ k ≤ n; subtract P(X ≤ k−1), not P(X ≤ k).", ["binomialtail"]),
	entry("binomialatleastone", "Binomial probability (at least one success)", raw`P(X\ge1)=1-(1-p)^n`, "For n independent trials with constant success probability p.", ["atleastonesuccess"]),
	entry("factorial", "Factorial", raw`n!=n(n-1)\cdots 1,\quad 0!=1`, "Multiply the positive integers up to n; 0! equals one.", ["factorialformula"]),
	entry("countingaddition", "Addition principle of counting", raw`N=n_1+n_2+\cdots+n_k`, "Add counts for mutually exclusive cases.", ["countingsumrule", "additionprincipleofcounting"]),
	entry("permutationswithrepetition", "Permutations with repetition", raw`N=n^r`, "For r ordered positions with n choices each, when a choice can be reused.", ["permutationwithrepetition", "orderedwithreplacement", "permutationswithreplacement"]),
	entry("permutationswithidenticalitems", "Permutations with identical items", raw`N=\frac{n!}{n_1!\cdots n_k!},\quad \sum_{i=1}^k n_i=n`, "Arrange n items with fixed counts for indistinguishable items of each type.", ["permutationsofmultiset", "multisetpermutations", "permutationswithduplicates"]),
	entry("circularpermutations", "Circular permutations (rotations identical)", raw`N=(n-1)!`, "Arrange n distinct items around a circle; rotations are the same, reflections are different.", ["circularpermutation", "circulararrangements"]),
	entry("permutationcombinationrelationship", "Relationship between permutations and combinations", raw`{}_nP_r=r!\,{}_nC_r`, "Each unordered selection of r distinct items gives r! orderings.", ["nprncr", "permutationandcombination"]),
	entry("combinationcomplementidentity", "Combination symmetry", raw`\binom{n}{r}=\binom{n}{n-r}`, "Selecting r items is equivalent to choosing the n−r items left out.", ["combinationsymmetry", "binomialsymmetry"]),
	entry("countingrule", "Fundamental counting principle", raw`N=n_1n_2\cdots n_k`, "Multiply the number of choices at each step when every preceding sequence admits that step’s stated count.", ["countingprinciple", "multiplicationcountingrule", "fundamentalcountingprinciple"]),
	entry("permutations", "Permutations without replacement", raw`{}_nP_r=\frac{n!}{(n-r)!}`, "Counts ordered selections of r from n distinct objects.", ["npr", "permutationwithoutreplacement", "permutationswithoutrepetition"]),
	entry("combinations", "Combinations without replacement", raw`{}_nC_r=\binom{n}{r}=\frac{n!}{r!(n-r)!}`, "Counts unordered selections of r from n distinct objects.", ["ncr", "combinationwithoutreplacement", "combinationswithoutrepetition"]),
	entry("combinationswithrepetition", "Combinations with repetition", raw`\binom{n+r-1}{r}`, "Counts unordered selections of r items from n types when repetition is allowed.", ["starsandbars", "combinationwithrepetition", "combinationswithreplacement"]),
	entry("multinomialcoefficient", "Multinomial coefficient", raw`\binom{n}{n_1,\ldots,n_k}=\frac{n!}{\prod_{j=1}^k n_j!},\quad \sum_j n_j=n`, "Counts assignments to labelled groups of fixed sizes."),
	entry("additionrule", "Probability addition rule (union)", raw`P(A\cup B)=P(A)+P(B)-P(A\cap B)`, "Subtract the overlap to avoid counting it twice.", ["unionprobability", "inclusionexclusion"]),
	entry("complementrule", "Probability complement rule", raw`P(A^{\mathrm{c}})=1-P(A)`, "Useful for at-least-one probabilities.", ["complementprobability"]),
	entry("multiplicationrule", "Probability multiplication rule", raw`P(A\cap B)=P(A\mid B)P(B)`, "Requires P(B) > 0.", ["jointprobability"]),
	entry("independentprobability", "Intersection of independent events", raw`P(A\cap B)=P(A)P(B)`, "Equality is the independence criterion for two events."),
	entry("totalprobability", "Law of total probability", raw`P(A)=\sum_{i=1}^k P(A\mid B_i)P(B_i)`, "The B_i form a partition with positive probabilities."),
	entry("bayespartition", "Bayes’ rule with a partition", raw`P(B_j\mid A)=\frac{P(A\mid B_j)P(B_j)}{\sum_i P(A\mid B_i)P(B_i)}`, "Updates one hypothesis from a mutually exclusive and exhaustive set."),
	entry("continuousmean", "Expected value (continuous)", raw`\operatorname{E}[X]=\int_{-\infty}^{\infty}x f_X(x)\,dx`, "Requires an integrable random variable.", ["continuousexpectation"]),
	entry("totalexpectation", "Law of total expectation", raw`\operatorname{E}[X]=\operatorname{E}[\operatorname{E}[X\mid Y]]`, "Also called the tower property."),
	entry("totalvariance", "Law of total variance", raw`\operatorname{Var}(X)=\operatorname{E}[\operatorname{Var}(X\mid Y)]+\operatorname{Var}(\operatorname{E}[X\mid Y])`, "Within-group variance plus the variance of the conditional means."),
	entry("varianceofsum", "Variance of a sum", raw`\operatorname{Var}(X+Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)+2\operatorname{Cov}(X,Y)`, "The covariance term is zero when X and Y are independent."),
	entry("varianceoflinearcombination", "Variance of a linear combination", raw`\operatorname{Var}(a^\top X)=a^\top\Sigma a`, "Σ is the covariance matrix of the random vector X.", ["portfoliovariance"]),
	entry("covarianceidentity", "Covariance expectation identity", raw`\operatorname{Cov}(X,Y)=\operatorname{E}[XY]-\operatorname{E}[X]\operatorname{E}[Y]`, "Assumes finite second moments."),
	entry("normalpdf", "Normal distribution PDF", raw`f(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\left(-\frac{(x-\mu)^2}{2\sigma^2}\right)`, "Normal density with mean μ and variance σ².", ["gaussian", "normaldensity"]),
	entry("normalcdf", "Normal distribution CDF", raw`P(X\le x)=\Phi\!\left(\frac{x-\mu}{\sigma}\right)`, "Φ is the standard normal cumulative distribution."),
	entry("studenttpdf", "Student t distribution PDF", raw`f(t)=\frac{\Gamma((\nu+1)/2)}{\sqrt{\nu\pi}\,\Gamma(\nu/2)}\left(1+\frac{t^2}{\nu}\right)^{-(\nu+1)/2}`, "ν is the positive degrees of freedom.", ["studenttdistribution"]),
	entry("chisquaredpdf", "Chi-square distribution PDF", raw`f(x)=\frac{x^{\nu/2-1}e^{-x/2}}{2^{\nu/2}\Gamma(\nu/2)},\quad x>0`, "ν is the positive degrees of freedom; the density has support on x ≥ 0.", ["chisquaredistribution"]),
	entry("fdistributionpdf", "F distribution PDF", raw`f(x)=\frac{(d_1/d_2)^{d_1/2}x^{d_1/2-1}}{B(d_1/2,d_2/2)(1+d_1x/d_2)^{(d_1+d_2)/2}},\quad x>0`, "d₁ and d₂ are numerator and denominator degrees of freedom; B is the beta function."),
	entry("bernoullipmf", "Bernoulli distribution PMF", raw`P(X=x)=p^x(1-p)^{1-x},\quad x\in\{0,1\}`, "Single binary trial with success probability p.", ["bernoulli"]),
	entry("binomialmoments", "Binomial mean and variance", raw`\operatorname{E}[X]=np,\quad \operatorname{Var}(X)=np(1-p)`, "Independent Bernoulli trials with constant success probability."),
	entry("poissonmoments", "Poisson mean and variance", raw`\operatorname{E}[X]=\operatorname{Var}(X)=\lambda`, "Poisson rate λ applies to the observation interval."),
	entry("geometricpmf", "Geometric distribution PMF", raw`P(X=k)=(1-p)^{k-1}p,\quad k=1,2,\ldots`, "Counts trials up to and including the first success.", ["geometricdistribution"]),
	entry("negativebinomialpmf", "Negative binomial distribution PMF", raw`P(X=k)=\binom{k-1}{r-1}p^r(1-p)^{k-r},\quad k=r,r+1,\ldots`, "Counts total trials up to and including the r-th success.", ["negativebinomial"]),
	entry("hypergeometricpmf", "Hypergeometric distribution PMF", raw`P(X=k)=\frac{\binom{K}{k}\binom{N-K}{n-k}}{\binom{N}{n}}`, "Successes in n draws without replacement from N objects of which K are successes.", ["hypergeometric"]),
	entry("multinomialpmf", "Multinomial distribution PMF", raw`P(X_1=x_1,\ldots,X_k=x_k)=\frac{n!}{\prod_i x_i!}\prod_i p_i^{x_i}`, "Independent categorical trials; counts sum to n and category probabilities sum to 1."),
	entry("uniformpdf", "Continuous uniform distribution PDF", raw`f(x)=\frac{1}{b-a},\quad a\le x\le b`, "Density is zero outside [a,b], with a < b.", ["uniformdistribution"]),
	entry("uniformmoments", "Continuous uniform mean and variance", raw`\operatorname{E}[X]=\frac{a+b}{2},\quad\operatorname{Var}(X)=\frac{(b-a)^2}{12}`, "For a continuous uniform distribution on [a,b]."),
	entry("exponentialpdf", "Exponential distribution PDF", raw`f(x)=\lambda e^{-\lambda x},\quad x\ge0`, "Rate parametrization, with mean 1/λ.", ["exponentialdistribution"]),
	entry("exponentialcdf", "Exponential distribution CDF", raw`F(x)=1-e^{-\lambda x},\quad x\ge0`, "The survival probability at x is exp(−λx)."),
	entry("gammapdf", "Gamma distribution PDF (shape and rate)", raw`f(x)=\frac{\beta^\alpha}{\Gamma(\alpha)}x^{\alpha-1}e^{-\beta x},\quad x>0`, "Shape α and rate β; if given scale θ, set β=1/θ.", ["gammadistribution"]),
	entry("betapdf", "Beta distribution PDF", raw`f(x)=\frac{x^{\alpha-1}(1-x)^{\beta-1}}{B(\alpha,\beta)},\quad 0<x<1`, "α and β are positive shape parameters.", ["betadistribution"]),
	entry("lognormalpdf", "Lognormal distribution PDF", raw`f(x)=\frac{1}{x\sigma\sqrt{2\pi}}\exp\!\left(-\frac{(\ln x-\mu)^2}{2\sigma^2}\right),\quad x>0`, "μ and σ are the mean and standard deviation of log X.", ["lognormaldistribution"]),
	entry("weibullpdf", "Weibull distribution PDF", raw`f(x)=\frac{k}{\lambda}\left(\frac{x}{\lambda}\right)^{k-1}e^{-(x/\lambda)^k},\quad x>0`, "Shape k and scale λ are positive.", ["weibulldistribution"]),
	// Sampling, inference, and nonparametric tests
	entry("centraltheorem", "Central limit theorem (sample mean)", raw`\frac{\sqrt{n}(\bar X_n-\mu)}{\sigma}\xrightarrow{d}\mathcal{N}(0,1)`, "Standard form for independent, identically distributed observations with finite, nonzero variance.", ["centrallimittheorem"]),
	entry("populationmeanstandarderror", "Standard error of the mean (known σ)", raw`\operatorname{SE}(\bar X)=\frac{\sigma}{\sqrt n}`, "For independent observations with known population standard deviation."),
	entry("finitepopulationcorrection", "Finite population correction for SE", raw`\operatorname{SE}(\bar X)=\frac{\sigma}{\sqrt n}\sqrt{\frac{N-n}{N-1}}`, "Simple random sample without replacement of size n; σ² uses denominator N.", ["fpc"]),
	entry("proportionstandarderror", "Estimated standard error of a proportion", raw`\operatorname{SE}(\hat p)=\sqrt{\frac{\hat p(1-\hat p)}{n}}`, "Independent binary observations; plug-in estimate."),
	entry("meanzinterval", "Confidence interval for a mean (known σ)", raw`\bar x\pm z_{1-\alpha/2}\frac{\sigma}{\sqrt n}`, "Exact under normal sampling with known σ; otherwise depends on a normal approximation."),
	entry("welcht", "Welch two-sample t statistic", raw`t=\frac{(\bar x_1-\bar x_2)-\Delta_0}{\sqrt{s_1^2/n_1+s_2^2/n_2}}`, "Independent samples; does not assume equal variances.", ["twosamplet", "unequalvariancettest"]),
	entry("welchdegreesoffreedom", "Welch–Satterthwaite degrees of freedom", raw`\nu\approx\frac{(s_1^2/n_1+s_2^2/n_2)^2}{(s_1^2/n_1)^2/(n_1-1)+(s_2^2/n_2)^2/(n_2-1)}`, "Approximate degrees of freedom used by the Welch t test and interval.", ["welchdf", "satterthwaite"]),
	entry("welchinterval", "Confidence interval for two means (Welch)", raw`(\bar x_1-\bar x_2)\pm t_{1-\alpha/2,\nu}\sqrt{s_1^2/n_1+s_2^2/n_2}`, "ν is the Welch–Satterthwaite degrees of freedom."),
	entry("pairedt", "Paired t statistic", raw`t=\frac{\bar d-\Delta_0}{s_d/\sqrt n},\quad \nu=n-1`, "Compute d within each pair first; n counts pairs. Delta_0 is the hypothesized mean paired difference.", ["pairedttest"]),
	entry("pairedinterval", "Confidence interval for paired differences", raw`\bar d\pm t_{1-\alpha/2,n-1}\frac{s_d}{\sqrt n}`, "Use the standard deviation of the paired differences."),
	entry("pooledvariance", "Pooled sample variance", raw`s_p^2=\frac{(n_1-1)s_1^2+(n_2-1)s_2^2}{n_1+n_2-2}`, "Pooled estimate under the common-variance assumption."),
	entry("pooledttest", "Pooled two-sample t statistic", raw`t=\frac{(\bar x_1-\bar x_2)-\Delta_0}{s_p\sqrt{1/n_1+1/n_2}},\quad \nu=n_1+n_2-2`, "Independent samples with a common population variance.", ["equalvariancettest"]),
	entry("onesamplez", "One-sample z statistic for a mean", raw`z=\frac{\bar x-\mu_0}{\sigma/\sqrt n}`, "Known population standard deviation."),
	entry("oneproportionz", "One-proportion z statistic", raw`z=\frac{\hat p-p_0}{\sqrt{p_0(1-p_0)/n}}`, "Uses the null proportion in the denominator; requires suitable expected counts."),
	entry("twoproportionz", "Two-proportion z statistic (pooled)", raw`z=\frac{\hat p_1-\hat p_2}{\sqrt{\hat p(1-\hat p)(1/n_1+1/n_2)}},\quad\hat p=\frac{x_1+x_2}{n_1+n_2}`, "Tests equal population proportions for independent samples."),
	entry("wilsoninterval", "Wilson score interval for a proportion", raw`\frac{\hat p+z^2/(2n)\pm z\sqrt{\hat p(1-\hat p)/n+z^2/(4n^2)}}{1+z^2/n}`, "Use z = z_(1−α/2) for a two-sided interval.", ["wilsonscore"]),
	entry("waldproportioninterval", "Wald confidence interval for a proportion", raw`\hat p\pm z_{1-\alpha/2}\sqrt{\hat p(1-\hat p)/n}`, "Large-sample normal approximation; Wilson is preferable near 0 or 1 or at small n."),
	entry("chisquaredtest", "Pearson chi-square statistic", raw`\chi^2=\sum_i\frac{(O_i-E_i)^2}{E_i}`, "O_i and E_i are observed and expected frequencies; degrees of freedom depend on the test.", ["chisquaretest", "pearsonchisquare"]),
	entry("chiindependenceexpected", "Chi-square independence expected counts", raw`E_{ij}=\frac{R_i C_j}{n},\quad \nu=(r-1)(c-1)`, "Row total R_i times column total C_j, divided by the grand total."),
	entry("variancechisquaretest", "Chi-square test for population variance", raw`\chi^2=\frac{(n-1)s^2}{\sigma_0^2},\quad \nu=n-1`, "Exact under independent normal sampling."),
	entry("varianceconfidenceinterval", "Confidence interval for population variance", raw`\left[\frac{(n-1)s^2}{\chi^2_{1-\alpha/2,n-1}},\frac{(n-1)s^2}{\chi^2_{\alpha/2,n-1}}\right]`, "Uses lower-tail chi-square quantiles under independent normal sampling."),
	entry("ftestvariance", "F test for a variance ratio", raw`F=\frac{s_1^2/s_2^2}{\sigma_1^2/\sigma_2^2},\quad (\nu_1,\nu_2)=(n_1-1,n_2-1)`, "Under the null, plug in the hypothesized ratio, usually one. Assumes independent normal samples."),
	entry("anova", "One-way ANOVA F statistic", raw`F=\frac{SS_{\mathrm{between}}/(k-1)}{SS_{\mathrm{within}}/(n-k)}`, "k groups and n total observations; classical test assumes independent normal errors with common variance.", ["onewayanova", "anovaf"]),
	entry("anovabetween", "ANOVA between-group sum of squares", raw`SS_{\mathrm{between}}=\sum_{j=1}^k n_j(\bar x_j-\bar x)^2`, "Grand mean is weighted by group sizes."),
	entry("anovawithin", "ANOVA within-group sum of squares", raw`SS_{\mathrm{within}}=\sum_{j=1}^k\sum_{i=1}^{n_j}(x_{ij}-\bar x_j)^2`, "Measures variation within groups."),
	entry("mannwhitney", "Mann–Whitney U statistic (group 1)", raw`U_1=R_1-\frac{n_1(n_1+1)}{2}`, "R₁ is group 1’s sum of pooled ascending ranks. Assign average ranks to ties; adjust inference for ties.", ["wilcoxonranksum"]),
	entry("wilcoxonsignedrank", "Wilcoxon signed-rank statistic W⁺", raw`W^+=\sum_{i:d_i>0}R_i`, "Rank nonzero absolute paired differences, average ties, then sum the ranks of positive differences.", ["signedrank"]),
	entry("kruskalwallis", "Kruskal–Wallis H (before tie correction)", raw`H=\frac{12}{n(n+1)}\sum_{j=1}^k\frac{R_j^2}{n_j}-3(n+1)`, "R_j is group j’s sum of pooled ranks. Divide H by the tie correction factor when there are ties."),
	entry("cohensd", "Cohen’s d for independent groups", raw`d=\frac{\bar x_1-\bar x_2}{s_p}`, "Standardized mean difference using the pooled sample SD."),
	entry("oddsratio", "Odds ratio (2×2)", raw`\operatorname{OR}=\frac{ad}{bc}`, "Rows are groups; columns are event and non-event. Product ratio for the table (a,b),(c,d)."),
	entry("relativerisk", "Relative risk (2×2)", raw`\operatorname{RR}=\frac{a/(a+b)}{c/(c+d)}`, "Event rate in the first group divided by the event rate in the second."),
	entry("samplesizemean", "Sample size for a mean (margin of error)", raw`n=\left\lceil\left(\frac{z_{1-\alpha/2}\sigma}{E}\right)^2\right\rceil`, "E is the desired half-width and σ is known or a planning estimate."),
	entry("samplesizeproportion", "Sample size for a proportion (margin of error)", raw`n=\left\lceil\frac{z_{1-\alpha/2}^2p^*(1-p^*)}{E^2}\right\rceil`, "Use p*=0.5 if no planning estimate is available; normal approximation."),
	// Regression, forecasting, and applied risk
	entry("regressionprediction", "Simple linear regression fitted value", raw`\hat y_i=\hat\beta_0+\hat\beta_1x_i`, "Fitted conditional mean under the linear model."),
	entry("regressionresidual", "Regression residual", raw`e_i=y_i-\hat y_i`, "Observed response minus fitted response."),
	entry("residualsumofsquares", "Residual sum of squares", raw`\operatorname{RSS}=\sum_{i=1}^n(y_i-\hat y_i)^2`, "Also called error sum of squares (SSE).", ["sse", "rss"]),
	entry("totalsumofsquares", "Total sum of squares", raw`\operatorname{TSS}=\sum_{i=1}^n(y_i-\bar y)^2`, "Centered variation of the observed response.", ["sst", "tss"]),
	entry("regressionstderr", "Residual standard error", raw`s_e=\sqrt{\frac{\operatorname{RSS}}{n-p-1}}`, "Ordinary least squares with an intercept and p predictors.", ["residualstandarderror", "regressionstandarderror"]),
	entry("regressionslopese", "Standard error of a simple regression slope", raw`\operatorname{SE}(\hat\beta_1)=\frac{s_e}{\sqrt{\sum_i(x_i-\bar x)^2}}`, "Classical homoskedastic simple linear regression with intercept."),
	entry("adjustedrsquared", "Adjusted R²", raw`\bar R^2=1-(1-R^2)\frac{n-1}{n-p-1}`, "Model has an intercept and p predictors; n > p + 1."),
	entry("olsnormal", "Ordinary least squares coefficients (matrix)", raw`\hat\beta=(X^\top X)^{-1}X^\top y`, "This expression requires a full column-rank design matrix.", ["ols", "normalequation"]),
	entry("logisticregression", "Logistic regression probability", raw`p=\frac{1}{1+\exp[-(\beta_0+x^\top\beta)]}`, "Converts log-odds to probability for a binary response.", ["logisticprobability", "sigmoidregression"]),
	entry("logit", "Logit (log-odds)", raw`\operatorname{logit}(p)=\ln\frac{p}{1-p}`, "Defined for 0 < p < 1.", ["logodds"]),
	entry("rmse", "Root mean squared error (RMSE)", raw`\operatorname{RMSE}=\sqrt{\frac{1}{n}\sum_i(y_i-\hat y_i)^2}`, "Prediction error in the original units."),
	entry("mae", "Mean absolute error (MAE)", raw`\operatorname{MAE}=\frac{1}{n}\sum_i|y_i-\hat y_i|`, "Averages prediction error magnitudes."),
	entry("meansquarederror", "Mean squared error (prediction)", raw`\operatorname{MSE}=\frac{1}{n}\sum_i(y_i-\hat y_i)^2`, "Prediction metric. ANOVA error mean square uses residual degrees of freedom instead."),
	entry("loglikelihood", "Log-likelihood for independent observations", raw`\ell(\theta)=\sum_{i=1}^n\ln f_\theta(x_i)`, "Use the applicable joint likelihood when observations are dependent."),
	entry("aic", "Akaike information criterion (AIC)", raw`\operatorname{AIC}=2k-2\ell(\hat\theta)`, "k fitted parameters; compare models on the same response and data."),
	entry("bic", "Bayesian information criterion (BIC)", raw`\operatorname{BIC}=k\ln n-2\ell(\hat\theta)`, "k fitted parameters and n observations under the standard convention."),
	entry("autocorrelation", "Sample autocorrelation at lag k", raw`\hat\rho_k=\frac{\sum_{t=k+1}^n(x_t-\bar x)(x_{t-k}-\bar x)}{\sum_{t=1}^n(x_t-\bar x)^2}`, "Uses the full-series mean and common denominator across lags.", ["acf"]),
	entry("movingaverage", "Simple trailing moving average", raw`\operatorname{MA}_t=\frac{1}{m}\sum_{i=0}^{m-1}x_{t-i}`, "Average of the most recent m observations.", ["sma"]),
	entry("exponentialsmoothing", "Simple exponential smoothing", raw`\ell_t=\alpha x_t+(1-\alpha)\ell_{t-1},\quad \hat x_{t+1\mid t}=\ell_t`, "α lies between 0 and 1; choose an initial level.", ["ema"]),
	entry("expectedportfolio", "Expected portfolio return", raw`\operatorname{E}[R_p]=\sum_i w_i\operatorname{E}[R_i]`, "Portfolio weights multiply expected asset returns."),
	entry("twoassetvariance", "Two-asset portfolio variance", raw`\sigma_p^2=w_1^2\sigma_1^2+w_2^2\sigma_2^2+2w_1w_2\rho_{12}\sigma_1\sigma_2`, "Uses correlations and standard deviations measured over a common horizon."),
	entry("sharperatio", "Sharpe ratio", raw`S=\frac{\operatorname{E}[R_p-R_f]}{\operatorname{SD}(R_p-R_f)}`, "Use excess-return mean and standard deviation on the same horizon.", ["sharpe"]),
	entry("sortinoratio", "Sortino ratio (all-observations downside deviation)", raw`\operatorname{Sortino}=\frac{\bar R_p-B}{\sqrt{\frac{1}{n}\sum_i\min(0,R_{p,i}-B)^2}}`, "B is the minimum acceptable return per observation period.", ["sortino"]),
	entry("trackingerror", "Tracking error (sample SD of active return)", raw`TE=\sqrt{\frac{1}{n-1}\sum_{i=1}^n(a_i-\bar a)^2},\quad a_i=R_{p,i}-R_{b,i}`, "Use comparable portfolio and benchmark return periods."),
	entry("informationratio", "Information ratio", raw`IR=\frac{\bar R_p-\bar R_b}{TE}`, "Mean active return divided by tracking error, using the same interval."),
	symbol("factorialsymbol", "! (factorial symbol)", raw`!`, "Place after a nonnegative integer, as in 5!.", ["factorialsign"]),
	symbol("union", "∪ (union / OR)", raw`\cup`, "A ∪ B means A or B or both.", ["unionsymbol", "setunion"]),
	symbol("intersection", "∩ (intersection / AND)", raw`\cap`, "A ∩ B means both A and B occur.", ["intersectionsymbol", "setintersection"]),
	symbol("complement", "Aᶜ (event complement / NOT)", raw`A^{\mathrm{c}}`, "Aᶜ contains outcomes where A does not occur.", ["complementsymbol", "eventcomplement"]),
	symbol("given", "| (given / conditioning bar)", raw`\mid`, "A conditioning bar, as in P(A given B).", ["conditioningbar", "givensymbol", "conditionalbar"]),
	symbol("samplespace", "Ω (sample space)", raw`\Omega`, "The set of all possible outcomes.", ["samplespacesymbol"]),
	symbol("emptyset", "∅ (empty set)", raw`\varnothing`, "The set with no outcomes.", ["emptysetsymbol", "nullset"]),
	symbol("probabilitynotation", "P(A) (probability notation)", raw`P(A)`, "Probability that event A occurs.", ["probabilitysymbol", "eventprobabilitynotation"]),
	symbol("conditionalnotation", "P(A | B) (conditional probability notation)", raw`P(A\mid B)`, "Probability of A given that B occurs.", ["conditionalprobabilitysymbol", "conditionalprobabilitynotation"]),
	symbol("permutationnotation", "nPr (permutation notation)", raw`{}_nP_r`, "Ordered selection of r distinct items from n.", ["permutationsymbol", "nprsymbol", "nprnotation"]),
	symbol("combinationnotation", "nCr (combination notation)", raw`{}_nC_r`, "Unordered selection of r distinct items from n.", ["combinationsymbol", "ncrsymbol", "ncrnotation"]),
	symbol("binomialcoefficient", "n choose r (binomial coefficient)", BINOMIAL_LATEX, "Stacked notation equivalent to nCr.", ["nchooser", "nchoosek", "binomialcoefficientsymbol"]),
	symbol("stack", "Stack without a line", STACK_PREVIEW, "Put any expression above another, with no bar or surrounding parentheses.", ["stackwithoutline", "topbottom", "barlessstack", "verticalstack"]),
	{ ...entry("squareroot", "√ (square root)", raw`\sqrt{x}`, "Insert a radical and type the expression under the bar.", ["sqrt", "root", "radical", "underroot"]), topic: "Symbols" },
	...CFA_QUANT_FORMULAS,
];

export const STATISTICS_COMMANDS: ReadonlyMap<string, string> = new Map(
	STATISTICS_FORMULAS.filter(({ id }) => id !== "squareroot").flatMap(({ command, aliases, latex }) => [command, ...aliases].map((key) => [key, latex] as const)),
);

/** Keep explanations for closely related templates visible even in compact pickers. */
const explanatoryFormulaIds = new Set([
	"regressionforecastvariance", "regressionforecastse",
	"loglinregression", "linlogregression", "loglogregression",
]);
export function hasFormulaPickerDescription(id: string): boolean {
	return explanatoryFormulaIds.has(id);
}

/** Generic terms show the meaningful variants before less direct text matches. */
const formulaGroups: Readonly<Record<string, readonly string[]>> = {
	atop: ["stack"],
	squareroot: ["squareroot"],
	sqrt: ["squareroot"],
	root: ["squareroot"],
	radical: ["squareroot"],
	underroot: ["squareroot"],

	permutation: ["permutations", "permutationswithrepetition", "permutationswithidenticalitems", "circularpermutations", "permutationnotation", "permutationcombinationrelationship"],
	combination: ["combinations", "combinationswithrepetition", "binomialcoefficient", "combinationnotation", "combinationcomplementidentity", "permutationcombinationrelationship"],
	combinatorics: ["countingrule", "countingaddition", "factorial", "permutations", "permutationswithrepetition", "combinations", "combinationswithrepetition"],
	permutations: ["permutations", "permutationswithrepetition", "permutationswithidenticalitems", "circularpermutations", "permutationnotation", "permutationcombinationrelationship"],
	combinations: ["combinations", "combinationswithrepetition", "binomialcoefficient", "combinationnotation", "combinationcomplementidentity", "permutationcombinationrelationship"],
	probability: ["equallylikely", "conditionalprobability", "multiplicationrule", "additionrule", "complementrule", "totalprobability", "bayesrule", "empiricalprobability", "marginalprobability", "independentprobability"],
	odds: ["oddsfromprobability", "probabilityfromodds", "bayesodds"],
	atleastone: ["independentatleastone", "binomialatleastone"],
	binomial: ["binomialprobability", "binomialcdf", "binomialatleast", "binomialatleastone", "binomialmoments"],
	bayes: ["bayesrule", "bayespartition", "bayesodds"],
	andprobability: ["multiplicationrule", "independentprobability"],
	orprobability: ["additionrule", "mutuallyexclusive", "threeeventunion"],
	standarddeviation: ["populationstdev", "std-dev"],
	stddev: ["populationstdev", "std-dev"],
	stdev: ["populationstdev", "std-dev"],
	sd: ["populationstdev", "std-dev"],
	variance: ["variance", "populationvariance"],
	covariance: ["covariance", "populationcovariance"],
	cov: ["covariance", "populationcovariance"],
	cor: ["pearson", "populationcorrelation", "spearman", "kendalltau"],
	correlation: ["pearson", "populationcorrelation", "spearman", "spearmanmidranks", "kendalltau", "partialcorrelation", "pointbiserial"],
	correlationcoefficient: ["pearson", "populationcorrelation", "spearman", "spearmanmidranks", "kendalltau"],
	pearsoncorrelation: ["pearson", "populationcorrelation"],
	pearsoncorrelationcoefficient: ["pearson", "populationcorrelation"],
	spearmancorrelation: ["spearman", "spearmanmidranks"],
	rankcorrelation: ["spearman", "spearmanmidranks", "kendalltau"],
	semideviation: ["meansemideviation", "downsidedeviation", "sampletargetdownsidedeviation", "belowtargetsemideviation"],
	downsidedeviation: ["downsidedeviation", "sampletargetdownsidedeviation", "belowtargetsemideviation", "meansemideviation"],
	semivariance: ["semivariance", "targetsemivariance", "uppersemivariance"],
	// CFA Quant common names and exam notation; preserve precise variants.
	cfaquant: CFA_QUANT_FORMULAS.map(({ id }) => id),
	hypothesistesting: ["hypothesisteststatistic", "lefttailedtest", "righttailedtest", "twotailedtest", "typeoneerror", "typetwoerror", "testpower", "onesamplet", "onesamplez"],
	hypothesistest: ["hypothesisteststatistic", "lefttailedtest", "righttailedtest", "twotailedtest"],
	ttest: ["onesamplet", "pooledttest", "welcht", "pairedt", "correlationttest", "spearmanttest"],
	ztest: ["onesamplez", "oneproportionz", "twomeansz", "twoproportionz"],
	twosamplet: ["pooledttest", "welcht", "pairedt"],
	differenceinmeans: ["pooledttest", "welcht", "pairedt"],
	twosamplettest: ["pooledttest", "welcht", "pairedt"],
	paireddifferences: ["paireddifferences", "pairedmean", "pairedvariance", "pairedstdev", "pairedstandarderror", "pairedt", "pairedinterval"],
	paireddifferencestest: ["pairedt", "paireddifferences", "pairedmean", "pairedstdev", "pairedstandarderror", "pairedinterval"],
	pairedtest: ["pairedt", "pairedinterval", "pairedmean", "pairedstdev", "pairedstandarderror"],
	pairedttest: ["pairedt", "pairedmean", "pairedstdev", "pairedstandarderror", "pairedinterval"],
	ci: ["confidenceintervalgeneral", "meanconfidenceinterval", "meanzinterval", "pairedinterval", "pooledconfidenceinterval", "welchinterval"],
	confidenceinterval: ["confidenceintervalgeneral", "meanconfidenceinterval", "meanzinterval", "pairedinterval", "pooledconfidenceinterval", "welchinterval", "regressioncoeffinterval"],
	pvalue: ["pvalueleft", "pvalueright", "pvaluetwo"],
	criticalvalue: ["lefttailedtest", "righttailedtest", "twotailedtest"],
	chisquare: ["variancechisquaretest", "chisquaredtest", "chiindependenceexpected", "chiindependencedf", "chistandardizedresidual"],
	chisquaretest: ["chisquaredtest", "variancechisquaretest", "chiindependenceexpected", "chiindependencedf"],
	ftest: ["ftestvariance", "varianceratiodf", "regressionfstatistic", "anova"],
	standarderror: ["standarderror", "populationmeanstandarderror", "pairedstandarderror", "regressionslopese", "regressioninterceptse", "regressionforecastse", "standarderrorestimate"],
	targetsemideviation: ["sampletargetdownsidedeviation", "downsidedeviation", "belowtargetsemideviation"],
	regression: ["simplelinearregressionmodel", "regressionslope", "regressionintercept", "regressionprediction", "regressionresidual", "regressionssr", "regressiondecomposition", "rsquared", "regressionfstatistic", "standarderrorestimate", "regressionforecastse", "regressionpredictioninterval"],
	linearregression: ["simplelinearregressionmodel", "regressionslope", "regressionintercept", "regressionprediction", "regressionresidual", "rsquared", "regressionfstatistic", "regressionforecastse"],
	anova: ["anova", "regressiondecomposition", "regressionfstatistic", "regressionmsr", "regressionmse", "anovabetween", "anovawithin"],
	regressioncoefficients: ["cfaregressionslope", "cfaregressionintercept", "cfaregressionslopese", "regressionslope", "regressionslopecov", "regressionintercept", "regressionolsobjective", "regressionslopese", "regressioninterceptse", "bzerohat", "bonehat"],
	regressionsymbols: ["yhat", "capitalyhat", "forecastyhat", "fittedyhat", "bzerohat", "bonehat", "regressionresidualsymbol", "regressionerrorsymbol", "regressionseesymbol", "forecastsesymbol", "regressioninterceptsesymbol", "regressionslopesesymbol"],
	regressionfit: ["rsquared", "regressionrsquaredss", "coefficientofdeterminationpearson", "standarderrorestimate", "regressionseestnote", "regressionresidual", "regressionresidualsumzero"],
	regressioninference: ["regressionslopehypotheses", "regressionfstatistic", "regressionslopett", "regressionintercepttt", "regressiontcritical", "regressioncoeffinterval", "regressioncorrelationf", "regressionfrsquared"],
	regressionassumptions: ["regressionhomoscedasticity", "regressionindependence", "regressionnormality", "regressionheteroskedasticity", "regressionserialcorrelation"],
	regressiondiagnostics: ["regressionresidual", "regressionabsoluteerror", "regressionhomoscedasticity", "regressionheteroskedasticity", "regressionserialcorrelation", "regressionnormality"],
	regressionprediction: ["regressionprediction", "regressionforecasthat", "regressionforecastvariance", "regressionforecastse", "regressionpredictioninterval", "regressionmeanse", "regressionmeaninterval", "forecastyhat", "forecastsesymbol", "forecastxsymbol"],
	forecasterror: ["regressionforecastvariance", "regressionforecastse", "regressionpredictioninterval"],
	forecast: ["regressionforecastse", "regressionforecastvariance", "regressionforecasthat", "regressionpredictioninterval", "forecastsesymbol"],
	sf: ["regressionforecastse", "regressionforecastvariance", "forecastsesymbol"],
	sf2: ["regressionforecastvariance", "regressionforecastse"],
	seeregressionprediction: ["regressionforecastvariance", "regressionforecastse", "regressionpredictioninterval", "standarderrorestimate"],
	standarderrorofforecast: ["regressionforecastse", "regressionforecastvariance"],
	forecasterrorvariance: ["regressionforecastvariance", "regressionforecastse"],
	logmodels: ["loglinregression", "linlogregression", "loglogregression"],
	regressionlogmodels: ["loglinregression", "linlogregression", "loglogregression"],
	regressionfunctionalforms: ["loglinregression", "linlogregression", "loglogregression", "loglinearexactchange", "linlogexactchange", "loglogexactchange", "regressionbacktransform"],
	regressionanova: ["regressiondecomposition", "regressionfstatistic", "regressionmsr", "regressionmse", "regressionssr", "residualsumofsquares", "totalsumofsquares", "regressionanovadf", "regressionslopehypotheses", "regressionfrsquared", "cfaregressionsse"],
	r2: ["rsquared", "regressionrsquaredss", "coefficientofdeterminationpearson", "adjustedrsquared"],
	rsquared: ["rsquared", "regressionrsquaredss", "coefficientofdeterminationpearson", "adjustedrsquared"],
	sse: ["residualsumofsquares", "regressiondecomposition"],
	sst: ["totalsumofsquares", "regressiondecomposition"],
	mse: ["regressionmse", "meansquarederror"],
	spearman: ["spearman", "spearmanmidranks", "spearmanttest"],
	tvm: ["presentvalue", "futurevalue", "annuitypresentvalue", "annuityfuturevalue", "loanpayment", "gordongrowth", "forwardinterestrate"],
	cal: ["capitalallocationline"],
	returns: ["holdingperiodreturn", "arithmeticreturn", "geometricreturn", "annualizedreturn", "continuouslycompoundedreturn", "cumulativereturn", "realreturn", "relativeexcessreturn"],
	portfoliovariance: ["multiportfoliovariance", "twoassetvariance", "varianceoflinearcombination", "portfoliostandarddeviation"],
	indexweighting: ["priceweightedindex", "marketcapweightedindex", "floatweightedindex", "fundamentalweightedindex", "equalweightedindex"],
	var: ["normalvar", "normalvarwithmean", "historicalvar"],
	montecarlo: ["montecarloexpectation", "montecarlose", "geometricbrownianmotion", "gbmlogreturn", "correlatednormal"],
};

export function cleanFormulaQuery(query: string): string {
	return query.trim().replace(/^[/\\]/, "").replace(/^formula(?:\s+|$)/i, "").trim();
}

const normalize = (value: string): string => value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
function lookupKey(query: string): string {
	const literal = cleanFormulaQuery(query);
	if (literal === "Xbar" || literal === "X̄") return "capitalxbar";
	if (literal === "Yhat" || literal === "Ŷ" || literal === "Ŷ" || /^hat\s*\{\s*Y\s*\}$/.test(literal)) return "capitalyhat";
	if (literal === "ŷ" || literal === "ŷ" || /^hat\s*\{\s*y\s*\}$/.test(literal)) return "yhat";
	if (literal === "Ybar" || literal === "Ȳ" || literal === "Ȳ") return "capitalybar";
	if (literal === "!") return "factorialsymbol";
	if (literal === "n!") return "factorial";
	if (literal === "∪") return "union";
	if (literal === "∩") return "intersection";
	if (literal === "Aᶜ") return "complement";
	if (literal === "|" || literal === "∣") return "given";
	if (literal === "Ω") return "samplespace";
	if (literal === "∅") return "emptyset";
	if (/^P\s*\(\s*A\s*\)$/i.test(literal)) return "probabilitynotation";
	if (/^P\s*\(\s*A\s*[|∣]\s*B\s*\)$/i.test(literal)) return "conditionalnotation";
	if (literal === "√") return "squareroot";
	if (literal === "≠" || literal === "!=") return "notequal";
	if (literal === "x̄") return "xbar";
	if (literal === "ȳ" || literal === "ȳ") return "ybar";
	if (literal === "d̄") return "pairedmean";
	if (/^[χΧ]\s*[²2]$/u.test(literal)) return "chisquare";
	return normalize(literal);
}

const tokenize = (value: string): string[] => value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
const searchable = STATISTICS_FORMULAS.map((formula) => ({
	formula,
	names: [formula.command, ...formula.aliases, normalize(formula.name)],
	tokens: [...tokenize(formula.name), ...tokenize(formula.topic), ...formula.aliases, formula.command],
}));

export function isDirectStatisticsQuery(query: string): boolean {
	const key = lookupKey(query);
	return Boolean(key) && (Boolean(Object.prototype.hasOwnProperty.call(formulaGroups, key)) ||
		STATISTICS_COMMANDS.has(key) || searchable.some(({ names }) => names.includes(key)));
}

/** Natural-language search shared by the visual equation, slash search and offline library. */
export function statisticsMatches(query: string): StatsFormula[] {
	const normalized = lookupKey(query);
	if (!normalized) return cleanFormulaQuery(query) ? [] : [...STATISTICS_FORMULAS];
	const group = Object.prototype.hasOwnProperty.call(formulaGroups, normalized) ? formulaGroups[normalized] : [];
	const terms = tokenize(cleanFormulaQuery(query));
	const results = searchable.map(({ formula, names, tokens }) => {
		const groupOrder = group.indexOf(formula.id);
		const score = groupOrder >= 0 ? groupOrder - 1000
			: names.includes(normalized) ? 0
			: names.some((name) => name.startsWith(normalized)) ? 1
			: terms.length > 1 && terms.every((term) => term.length > 1 && tokens.some((word) => word.startsWith(term))) ? 2
			: normalized.length >= 3 && names.some((name) => name.includes(normalized)) ? 3 : Infinity;
		return { formula, score };
	}).filter(({ score }) => Number.isFinite(score));
	return results.sort((a, b) => a.score - b.score).map(({ formula }) => formula);
}
