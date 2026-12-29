# CFA Level I Quantitative Methods formula templates

MathPad includes 223 dedicated CFA Quant additions (in addition to the original statistics, probability, and other math entries). These are mathematical equation templates, not calculators or a replacement for your study material. No account, download or setup is required. Use `/formula <query>` in a note, a backslash followed by a name in a visual equation, or **MathPad: Find a formula**. Examples: `/formula paired t`, `/formula regression ANOVA`, `\\pairedstdev`, `\\lefttailz`, `\\predictioninterval`. Existing /equation conversion and ordinary fraction input are unchanged.

The coverage was cross-checked to the 2027 Level I Quantitative Methods learning modules. Formulas use conventional mathematical notation and concise independent explanations, not curriculum prose or worked examples. Some variants (e.g. Welch inference, proportion tests, supplemental diagnostics) are complementary, rather than essential exam requirements. The introductory financial data science and appendix topics include conceptual discussion and tables; they are not all additional equations. Use the candidate curriculum for definitions, detailed assumptions, learning tasks and examples.

## Coverage by module

| Area | Example commands (both earlier and new entries) |
| --- | --- |
| 1 Returns of financial assets and instruments | `holdingperiodreturn`, `arithmeticreturn`, `geometricreturn`, `annualizedreturn`, `continuouslycompoundedreturn`, `realriskfreereturn`, `relativeexcessreturn`, `grossreturn`, `netreturn`, `aftertaxreturn`, `leveragedreturn` |
| 2 Types of financial returns | `priceonlyreturn`, `distributionreturn`, `simpleannualreturn`, `fxreturn`, `geometricreturn`, `realreturn` |
| 3 Benchmarking returns | `moneyweightedreturn`, `timeweightedreturn`, `indexportfolio`, `indexpricereturn`, `indextotalreturn`, `priceweightedindex`, `marketcapweightedindex`, `floatweightedindex`, `fundamentalweightedindex`, `equalweightedindex`, `indexdivisorreset` |
| 4 Time value of money in finance | `presentvalue`, `futurevalue`, `continuouspresentvalue`, `discountbondprice`, `couponbondprice`, `perpetualbondprice`, `loanpayment`, `gordongrowth`, `twostagedividendmodel`, `impliedstockreturn`, `implieddividendgrowth`, `justifiedforwardpe`, `justifiedtrailingpe`, `forwardinterestrate`, `continuousfxforward`, `binomialreplication` |
| 5 Statistical characteristics of asset returns | `mean`, `median`, `range`, `mad`, `medianabsolutedeviation`, `variance`, `populationvariance`, `standarddeviation`, `sampleskewnessmoment`, `sampleexcesskurtosis`, `populationcovariance`, `populationcorrelation`, `populationsemideviation`, `sampletargetdownsidedeviation`, `coefficientofvariation` |
| 6 Statistical distributions | `cumulativedistribution`, `probabilityinterval`, `discreteintervalprobability`, `expectedvalue`, `continuousmean`, `randomvariance`, `covarianceidentity`, `discreteuniformmoments`, `binomialmoments`, `poissoninterval`, `poissonshape`, `uniformmoments`, `normalpdf`, `lognormalmoments`, `logisticcdf`, `logisticmoments`, `jointcdf`, `marginaldensity`, `conditionalexpectation`, `conditionalvariance`, `conditionalcovariance`, `totalexpectation`, `bayesrule` |
| 7 Estimation and hypothesis testing | `estimatorbias`, `standarderror`, `meanconfidenceinterval`, `meanzinterval`, `normalvar`, `hypothesisteststatistic`, `lefttailedtest`, `righttailedtest`, `twotailedtest`, `typeoneerror`, `typetwoerror`, `testpower`, `onesamplet`, `onesamplez`, `pooledvariance`, `pooledttest`, `pairedt`, `pairedmean`, `pairedstdev`, `pairedstandarderror`, `variancechisquaretest`, `ftestvariance`, `correlationttest`, `spearman`, `spearmanttest`, `chiindependenceexpected`, `chisquaredtest`, `chiindependencedf`, `chistandardizedresidual` |
| 8 Return and risk of a financial portfolio | `portfolioperiodreturn`, `buyandholdreturn`, `rebalancedportfolioreturn`, `portfoliogeometricmean`, `multiportfoliovariance`, `covariancefromcorrelation`, `portfolioscenariovariance`, `equalweightdiversification`, `minvarianceweights`, `twoassetfrontiervariance`, `riskutility`, `capitalallocationline`, `capitalmarketline`, `capmreturn`, `capmregression` |
| 9 Simulation of financial asset prices and returns | `historicalscenariochange`, `linearpercentileinterpolation`, `bootstrapstandarderror`, `callpayoff`, `asiancallpayoff`, `gbmlogreturn`, `geometricbrownianmotion`, `correlatednormal` |
| 10 Applications of simple linear regression in finance | `simplelinearregressionmodel`, `regressionslope`, `regressionintercept`, `regressionresidual`, `regressiondecomposition`, `rsquared`, `regressionmsr`, `regressionmse`, `regressionfstatistic`, `standarderrorestimate`, `regressionslopese`, `regressioninterceptse`, `regressionslopett`, `regressionintercepttt`, `regressioncoeffinterval`, `regressionforecastse`, `regressionforecastvariance`, `regressionpredictioninterval`, `loglinregression`, `linlogregression`, `loglogregression`, `excessreturnsregressioninputs` |
| 11 Financial data science | Earlier general probability/Bayes and ML templates available; predominantly concepts rather than a required new equation set. |

## Dedicated additions

### Returns

| Template | Command | Notes |
| --- | --- | --- |
| Price return | `\priceonlyreturn` | Price appreciation alone; distributions excluded. |
| Distribution return | `\distributionreturn` | Income received during the holding period divided by beginning price. |
| Holding period total return | `\holdingperiodreturn` | Ending price minus beginning price plus income, over beginning price. |
| Geometric mean holding-period return | `\geometricreturn` | For comparable periods; gross return factors must be positive. |
| Arithmetic mean return | `\arithmeticreturn` | Average comparable single-period returns; not a compounded return. |
| Cumulative compounded return | `\cumulativereturn` | Compounds each simple return over the holding periods. |
| Annualized effective return | `\annualizedreturn` | c is the number of equivalent periods per year (e.g. 365/days). |
| Holding-period return from an annual effective return | `\holdingperiodfromannual` | Use the same compounding convention and day count. |
| Noncompounded annualized return | `\simpleannualreturn` | Simple scaling convention; not an effective compound return. |
| Continuously compounded (log) return | `\continuouslycompoundedreturn` | Converts between simple and continuously compounded return. |
| Cumulative continuously compounded return | `\cumulativelogreturn` | For a price series (or total-return index) with positive values. |
| Real risk-free return | `\realriskfreereturn` | Exact inflation-adjustment and small-rate approximation; π is inflation. |
| Nominal and real return (Fisher relation) | `\fisherrelation` | Compounding inflation and real returns; the additive form is approximate. |
| Real investment return | `\realreturn` | Exact inflation-adjusted purchasing-power change. |
| Required nominal return (risk premiums) | `\riskpremiumreturn` | Additive approximation; inflation plus real risk-free rate and exposures to risk premiums. |
| Relative excess return | `\relativeexcessreturn` | Exact relative gross-return ratio and additive approximation; same period. |
| Gross investment return after transaction costs | `\grossreturn` | Costs expressed relative to beginning investment; gross excludes management and admin fees. |
| Net investment return after fees | `\netreturn` | Rate deductions must use the same return denominator and time period. |
| After-tax nominal investment return | `\aftertaxreturn` | Assumes price gain and distribution taxed at their respective rates in the same period; actual tax rules may differ. |
| Capital gains tax amount | `\capitalgainstax` | Assumes a taxable realized gain at rate τg; ignores exemptions and loss rules. |
| Leveraged equity return | `\leveragedreturn` | Equity return for assets funded by debt and equity; no taxes, financing fees or changing balances. |
| Foreign-currency investment return | `\fxreturn` | FX return is appreciation of the foreign currency versus home currency; use home currency per foreign unit. |
| Foreign currency appreciation return | `\fxmovement` | S denotes units of home currency per foreign unit. |
| Implied inflation from real and nominal return | `\impliedinflation` | Nominal and real returns measured over the same period. |

### Benchmarking

| Template | Command | Notes |
| --- | --- | --- |
| Time-weighted rate of return (TWR) | `\timeweightedreturn` | Value at each external flow and chain-link subperiod returns to remove flow timing effects. |
| Money-weighted return (IRR) | `\moneyweightedreturn` | Investor cash flows signed consistently: contributions negative, withdrawals and ending value positive; IRR may not be unique. |
| Price-return index change | `\indexpricereturn` | Price-only index levels, excluding cash distributions. |
| Total-return index change | `\indextotalreturn` | D_I is distributions expressed in index points; if using total-return index levels use their ratio instead. |
| Weighted index return | `\indexportfolio` | Beginning-period weights, each return on the same basis as the index. |
| Price-weighted index level and weight | `\priceweightedindex` | D is the divisor adjusted for corporate actions and membership changes. |
| Market-cap weighted index weight | `\marketcapweightedindex` | Q is shares outstanding; P is price; D is divisor. |
| Float-adjusted market-cap weighting | `\floatweightedindex` | f is free-float fraction for each constituent. |
| Fundamentally weighted index weight | `\fundamentalweightedindex` | F_i is one consistent nonnegative fundamental measure, e.g. sales or book value. |
| Equal-weighted index weight | `\equalweightedindex` | Equal weights at rebalancing; drift between rebalances if prices move. |
| Index divisor adjustment | `\indexdivisorreset` | Preserves the pre-event index level when constituent aggregate value changes mechanically. |
| Weighted price aggregate index value | `\weightedindexlevel` | a_i is the constituent scaling factor of the specified index methodology; actual index divisor and weights depend on its construction. |
| Equal-weighted index level from holdings | `\equalweightedindexlevel` | Equal initial position values; q_i fixed until rebalancing, D divisor. |
| Index price and income contribution | `\indexpointsreturn` | For a rebalanced constituent portfolio; include income only for total-return calculation. |

### TVM

| Template | Command | Notes |
| --- | --- | --- |
| Future value of a lump sum | `\futurevalue` | r is effective rate per compounding period, t is number of periods. |
| Present value of a lump sum | `\presentvalue` | Discount at effective rate per period for matching periods. |
| Future value with m compoundings per year | `\compoundfrequencyfv` | Nominal annual rate r_nom and T years. |
| Effective annual interest rate (EAR) | `\effectiveannualrate` | Convert a quoted nominal annual rate to effective annual rate. |
| Continuous compounding future value | `\continuousfuturevalue` | r is continuously compounded annual rate; T in years. |
| Continuous compounding present value | `\continuouspresentvalue` | Discount with continuously compounded annual rate. |
| Effective annual rate from continuous rate | `\effectivecontinuousrate` | Equivalent annual continuous and effective rates. |
| Zero-coupon bond present value | `\discountbondprice` | Face value F at maturity T; r and T share the compounding period. |
| Coupon bond price | `\couponbondprice` | Coupon per period C, face F, yield r per period, T total periods. |
| Perpetual bond / level perpetuity price | `\perpetualbondprice` | First constant contractual payment C one period from now; r>0. |
| Present value of an ordinary annuity | `\annuitypresentvalue` | Constant payments at period end; if r=0, PV=CT. |
| Future value of an ordinary annuity | `\annuityfuturevalue` | Constant payments at period end; if r=0, FV=CT. |
| Present value of an annuity due | `\annuityduepv` | Payments at period start; if r=0, PV=CT. |
| Future value of an annuity due | `\annuityduefv` | Payments at period start; if r=0, FV=CT. |
| Amortizing loan payment | `\loanpayment` | Equal end-period installments; r per payment period. If r=0, PMT=PV/T. |
| Outstanding amortizing loan balance | `\loanbalance` | Balance just after kth payment; interest first, then principal. |
| Loan installment: interest and principal | `\loaninterestprincipal` | Beginning outstanding balance times periodic interest; remaining installment repays principal. |
| Dividend discount model | `\dividenddiscountmodel` | Present value of expected dividends, with risk-appropriate discount rate. |
| Zero-growth dividend valuation | `\zerogrowthdividend` | Level perpetual dividends; first payment one period ahead. |
| Future dividend under constant growth | `\dividendgrowth` | Assumes constant dividend growth per period. |
| Constant-growth dividend discount model (Gordon) | `\gordongrowth` | Perpetual constant growth; require r>g. |
| Two-stage dividend growth valuation | `\twostagedividendmodel` | Initial growth g_s for n periods, then permanent g_l; require r>g_l. |
| Dividend model terminal value | `\terminaldividendvalue` | At the end of explicit forecasts; require r>g_l. |
| Implied zero-coupon discount rate | `\implieddiscountyield` | PV and FV must be positive; for coupon bonds solve present-value equation for yield. |
| Implied return from Gordon valuation | `\impliedstockreturn` | Expected next-period dividend yield plus constant growth. |
| Implied growth from Gordon valuation | `\implieddividendgrowth` | Uses next-period dividend forecast; require r>g. |
| Justified forward price-to-earnings ratio | `\justifiedforwardpe` | Constant growth and payout ratio; forward earnings denominator. |
| Justified trailing price-to-earnings ratio | `\justifiedtrailingpe` | Constant growth and payout ratio; trailing earnings denominator. |
| Cash flow additivity (present value) | `\cashflowadditivity` | Same valuation date and discounting by consistent cash-flow risk and maturities. |
| Implied forward interest rate | `\forwardinterestrate` | Effective spot yields z_m and z_n with matching annual compounding; n>m. |
| Covered interest parity: forward FX rate | `\coveredfxforward` | Domestic currency units per one foreign unit; rates effective per year; same horizon. |
| Forward FX with continuous rates | `\continuousfxforward` | Quote is domestic currency per foreign unit; invert quote and rate order for the opposite convention. |
| Call option payoff at expiration | `\callpayoff` | K is strike. Payoff excludes premium paid. |
| Put option payoff at expiration | `\putpayoff` | K is strike. Payoff excludes premium paid. |
| One-step binomial option hedge ratio | `\binomialhedgeratio` | Option values V_u and V_d over the corresponding underlying prices; S_u differs from S_d. |
| One-period option replication value | `\binomialreplication` | Signed risk-free bond holding B₀; assumes no dividends or trading frictions. |
| Binomial risk-neutral option valuation | `\binomialriskneutral` | One-period no-arbitrage equivalent with 0<q<1; no dividends. |
| Present value of multiple cash flows | `\generaldiscountedcashflows` | r_t is effective spot discount rate for cash flow at maturity t; if constant use r. |
| Implied growth using current dividend | `\impliedtrailinggrowth` | Rearranged constant-growth dividend model when only current dividend, price and required return are known. |

### Descriptive statistics

| Template | Command | Notes |
| --- | --- | --- |
| Large-sample standardized moment skewness | `\sampleskewnessmoment` | Large-sample form with sample SD s; not the small-sample bias-corrected coefficient. |
| Large-sample excess kurtosis | `\sampleexcesskurtosis` | Large-sample form using sample SD s; not the small-sample bias-corrected estimator. |
| Population downside semi-deviation about mean | `\populationsemideviation` | Population convention; denominator includes all N observations. |

### Distributions

| Template | Command | Notes |
| --- | --- | --- |
| Continuous probability density normalization | `\pdfnormalization` | The density is nonnegative and integrates to one. |
| Discrete probability mass normalization | `\pmfnormalization` | Sum over the support of the discrete variable. |
| Discrete probability over interval | `\discreteintervalprobability` | Bounds included; sum probability mass at eligible support values. |
| Discrete uniform distribution on consecutive integers | `\discreteuniformpmf` | Integer endpoints a≤b; probability is zero outside support. |
| Discrete uniform mean and variance | `\discreteuniformmoments` | Consecutive integer support; not the continuous uniform variance. |
| Continuous uniform interval probability | `\uniformintervalprobability` | For uniform X on [a,b], assuming a≤c≤d≤b. |
| Normal approximation to binomial distribution | `\binomialnormalapproximation` | When expected successes and failures sufficiently large; use continuity correction for discrete bounds. |
| Poisson probability over time interval | `\poissoninterval` | λ is average event rate per time unit, t is interval duration. |
| Poisson skewness and kurtosis | `\poissonshape` | λ is expected count for the chosen interval and is positive. |
| Lognormal transformation | `\lognormaltransformation` | Positive Y is lognormal when its logarithm is normal. |
| Lognormal mean and variance | `\lognormalmoments` | μ and σ are parameters of ln Y, not of Y. |
| Logistic distribution CDF | `\logisticcdf` | Location μ, scale s>0. |
| Logistic distribution PDF | `\logisticpdf` | Derivative of logistic CDF; scale s>0. |
| Logistic distribution mean and variance | `\logisticmoments` | Symmetric, skewness zero; kurtosis 4.2 and excess kurtosis 1.2. |
| Joint cumulative distribution | `\jointcdf` | For continuous jointly distributed X and Y; first identity applies generally. |
| Joint density of independent variables | `\independentjointdensity` | Factorization holds for independent X and Y. |
| Marginal probability densities | `\marginaldensity` | Integrate a joint density over the other variable. |
| Conditional probability density | `\conditionaldensity` | Require positive marginal density at the given y. |
| Conditional expected value (discrete) | `\conditionalexpectation` | Probability-weighted mean given Y=y. |
| Conditional expected value (continuous) | `\conditionalcontinuousexpectation` | Conditional density as weighting function. |
| Conditional variance | `\conditionalvariance` | Variance about the conditional mean. |
| Conditional covariance | `\conditionalcovariance` | Covariance between variables conditional on event S. |

### Hypothesis testing

| Template | Command | Notes |
| --- | --- | --- |
| Estimator bias and unbiasedness | `\estimatorbias` | An unbiased estimator has zero bias; sample mean estimates population mean without bias under random sampling. |
| General confidence interval | `\confidenceintervalgeneral` | Symmetric pivotal interval; q is the appropriate t or z quantile as assumptions dictate. |
| Normal-parametric Value at Risk (zero mean) | `\normalvar` | Positive loss amount at given confidence under normal returns with assumed mean zero. |
| Normal-parametric Value at Risk (nonzero mean) | `\normalvarwithmean` | Normal single-period return, mean μ, positive-loss convention; use aligned horizon. |
| Generic standardized hypothesis-test statistic | `\hypothesisteststatistic` | Sampling distribution and standard error determined by the null and test assumptions. |
| Left-tailed hypothesis and rejection rule | `\lefttailedtest` | Set tail from the alternative hypothesis; q is the lower α quantile under H₀. |
| Right-tailed hypothesis and rejection rule | `\righttailedtest` | Set tail from the alternative hypothesis; q is the upper-tail α critical quantile under H₀. |
| Two-tailed hypothesis and rejection rule | `\twotailedtest` | For an equal-tail test; symmetric cases use &#124;T&#124; above positive critical value. |
| Left-tail p-value | `\pvalueleft` | F₀ is null CDF for continuous test statistic; reject if p≤α. |
| Right-tail p-value | `\pvalueright` | Continuous null CDF; reject if p≤α. |
| Two-sided p-value (symmetric null) | `\pvaluetwo` | For continuous null centered symmetrically at zero (z or t test). |
| Type I error / significance level | `\typeoneerror` | For a simple null at the specified size; composite null probability is controlled at α. |
| Type II error | `\typetwoerror` | Depends on actual alternative parameter and sample size. |
| Power of a hypothesis test | `\testpower` | Probability of rejecting the null when a particular alternative is true. |
| Paired observation differences | `\paireddifferences` | Choose a consistent subtraction order for every matched pair. |
| Mean of paired differences | `\pairedmean` | n counts pairs, not total individual observations. |
| Sample variance of paired differences | `\pairedvariance` | Compute pair differences first; n>1. |
| Sample standard deviation of paired differences | `\pairedstdev` | Sample SD of the difference series. |
| Standard error of paired differences mean | `\pairedstandarderror` | Independent pairs, n is number of pairs. |
| Two-sample z statistic, known variances | `\twomeansz` | Independent samples, known population variances; normal model or justified approximation. |
| Pooled confidence interval for difference in means | `\pooledconfidenceinterval` | Independent normal samples with common population variance. |
| Unpooled two-proportion confidence interval | `\twoproportionconfidenceinterval` | Large-sample interval with adequate cell counts; unlike null-equality test, do not pool. |
| Sample proportion | `\sampleproportion` | x successes among n observations, n>0. |
| Correlation null hypothesis | `\correlationhypotheses` | Two-sided null of no linear correlation; one-sided directions may be specified beforehand. |
| Spearman rank correlation t approximation | `\spearmanttest` | Large-sample approximation; use exact rank critical values for small samples and account for ties. |
| Chi-square independence degrees of freedom | `\chiindependencedf` | For r×c contingency table with no estimated extra parameters. |
| Standardized chi-square cell residual | `\chistandardizedresidual` | Pearson residual for a contingency-table cell, E>0; not adjusted residual. |
| Joint-category independence condition | `\chiindependencejoint` | Testable null for each joint event in a contingency table. |
| Variance-ratio F test degrees of freedom | `\varianceratiodf` | Independent normal samples; test equal variances with both tails of F distribution if alternative is two-sided. |
| Left-tailed z critical value | `\lefttailzcritical` | Standard normal test statistic under null; lower-tail critical value is usually negative. |
| Right-tailed z critical value | `\righttailzcritical` | Standard normal test statistic under null; upper-tail critical value is usually positive. |
| Two-tailed z critical value | `\twotailzcritical` | Symmetric rejection regions under the standard normal null. |

### Portfolio

| Template | Command | Notes |
| --- | --- | --- |
| Portfolio period return | `\portfolioperiodreturn` | Weights at beginning of the period; no unaccounted-for external cash flows. |
| Buy-and-hold multi-period portfolio return | `\buyandholdreturn` | No rebalancing or external flows; initial weights. |
| Rebalanced multi-period portfolio return | `\rebalancedportfolioreturn` | Weights updated at beginning of each period; chain-link portfolio returns. |
| Portfolio compounded log return | `\portfoliologreturn` | Calculate portfolio simple return first; weighted asset log returns generally differ. |
| Arithmetic mean of period portfolio returns | `\portfolioarithmeticmean` | Average single-period portfolio returns. |
| Geometric mean of portfolio returns | `\portfoliogeometricmean` | Compounded growth per comparable period. |
| Portfolio variance with N assets | `\multiportfoliovariance` | Includes every variance and covariance; weights sum to one. |
| Portfolio standard deviation | `\portfoliostandarddeviation` | Correlation matrix and consistent return horizon; diagonal correlations equal one. |
| Covariance from correlation and standard deviations | `\covariancefromcorrelation` | Same return interval and definitions for each series. |
| Portfolio return in scenario | `\portfolioscenarioreturn` | Portfolio weights fixed for each scenario. |
| Scenario-weighted expected portfolio return | `\portfolioscenarioexpectation` | Scenario probabilities sum to one. |
| Scenario-weighted portfolio variance | `\portfolioscenariovariance` | Variance weighted by scenario probabilities. |
| Equal-weight equal-variance portfolio risk | `\equalweightdiversification` | Equal individual variances; bar ρ is average distinct-pair correlation. |
| Large equally weighted portfolio variance limit | `\diversificationlimit` | Assuming equal variances and stable average pairwise correlation. |
| Global minimum-variance weights (two assets) | `\minvarianceweights` | Unconstrained minimum; if no shorting, restrict w_A to [0,1]; nonzero denominator. |
| Minimum-variance optimization constraint | `\minvarianceallocation` | Long-only fully invested minimum-variance optimization. |
| Two-asset weights for target return | `\frontierweights` | Expected return target; require distinct expected asset returns. |
| Two-asset minimum-variance frontier variance | `\twoassetfrontiervariance` | Two fully invested assets with distinct expected returns; long-only restrict target to their return range. |
| Mean-variance utility | `\riskutility` | Risk aversion coefficient A>0; returns and volatility in decimal units. |
| Risk-free and risky portfolio combination | `\riskfreemix` | Risk-free asset has zero return variance; absolute risky exposure permits shorting. |
| Capital allocation line (CAL) | `\capitalallocationline` | Positive exposure to chosen risky portfolio; CAL slope is its Sharpe ratio. |
| Capital market line (CML) | `\capitalmarketline` | For efficient combinations of risk-free asset and market portfolio. |
| Utility-maximizing risky portfolio weight | `\optimalriskyweight` | Mean-variance utility with unrestricted lending/borrowing at risk-free rate and A>0. |
| Capital asset pricing model (CAPM) | `\capmreturn` | Equilibrium expected return under CAPM assumptions. |
| Market beta as correlation ratio | `\marketbetaidentity` | Market variance must be positive. |
| Excess-return CAPM regression | `\capmregression` | Intercept measures average risk-adjusted excess return under the fitted model. |
| Weighted portfolio beta | `\portfoliobeta` | Same market benchmark and regression convention. |
| Variance–covariance matrix portfolio expression | `\covariancematrix` | Diagonal entries are individual asset variances; off-diagonal entries are covariances. |
| Correlation matrix | `\correlationmatrix` | For nonzero standard deviations; symmetric pairwise correlations. |

### Simulation

| Template | Command | Notes |
| --- | --- | --- |
| Historical scenario log-return P&L | `\historicalscenariochange` | Translate historical log scenario return into simple position P&L. |
| Linear percentile interpolation | `\linearpercentileinterpolation` | For target cumulative probability p bracketed by p₁ and p₂; p₁<p₂. |
| Historical simulation empirical VaR | `\historicalvar` | Convert lower-tail historical P&L quantile to positive-loss convention. |
| Bootstrap standard error | `\bootstrapstandarderror` | Resamples drawn with replacement; B bootstrap estimates, B>1. |
| Monte Carlo expectation estimate | `\montecarloexpectation` | Simulated draws; statistical precision improves with independent repetitions. |
| Monte Carlo standard error | `\montecarlose` | For independent draws; not model-error or parameter-error measure. |
| Geometric Brownian motion log-price change | `\gbmlogreturn` | μ is drift (use risk-free rate for risk-neutral pricing when no carry), σ annual volatility. |
| Geometric Brownian motion price step | `\geometricbrownianmotion` | Exact lognormal step under constant μ, σ and standard-normal Z. |
| Simulated correlated normal pair | `\correlatednormal` | Z1, Z2 independent standard normals; centered variables have correlation ρ. |
| Average-price (Asian) contingent payoff | `\asiancallpayoff` | Floating-strike Asian call; average of prescribed prices. |
| Two-position monetary portfolio variance | `\dollarportfoliovariance` | V_i is signed monetary exposure; volatilities and correlations use the same horizon. |

### Regression

| Template | Command | Notes |
| --- | --- | --- |
| Simple linear regression model | `\simplelinearregressionmodel` | Population intercept/slope with error ε; fitted line uses estimated coefficients. |
| Regression slope via covariance and variance | `\regressionslopecov` | Simple OLS with an intercept; nonzero variance of X. |
| Regression explained sum of squares (SSR) | `\regressionssr` | Explained variation around the sample outcome mean in OLS with intercept. |
| Regression ANOVA decomposition | `\regressiondecomposition` | OLS with intercept; total equals explained plus residual variation. |
| Mean square regression (MSR) | `\regressionmsr` | k predictors; simple regression has k=1. |
| Mean square error (regression MSE) | `\regressionmse` | k predictors plus intercept; denominator residual degrees of freedom, not prediction MSE over n. |
| Standard error of estimate (SEE) | `\standarderrorestimate` | Simple linear regression with intercept; units of dependent variable. |
| Regression overall F statistic | `\regressionfstatistic` | Tests all k slope coefficients zero under classical regression assumptions. |
| R-squared via ANOVA sums of squares | `\regressionrsquaredss` | OLS with intercept; SST>0. |
| Standard error of regression intercept | `\regressioninterceptse` | Homoskedastic simple OLS with intercept; s_e is residual standard error. |
| Regression slope t statistic | `\regressionslopett` | Test a hypothesized slope in simple linear regression. |
| Regression intercept t statistic | `\regressionintercepttt` | Test a hypothesized intercept in simple linear regression. |
| Confidence interval for regression coefficient | `\regressioncoeffinterval` | Simple regression, classical assumptions; j=0 or 1. |
| Standard error for fitted conditional mean | `\regressionmeanse` | Uncertainty of conditional mean prediction, not a new observation. |
| Standard error of forecast (s_f) | `\regressionforecastse` | Square root of forecast error variance; multiply by critical t for the prediction interval. SEE = residual standard error. |
| Confidence interval for regression mean response | `\regressionmeaninterval` | Confidence interval for conditional mean at X_f. |
| Prediction interval for a future individual outcome | `\regressionpredictioninterval` | Uses forecast SE with the additional observation-noise term; not mean confidence interval. |
| Log-linear model (log Y, linear X) | `\loglinregression` | Y>0; a 1-unit increase in X changes fitted Y by approximately 100b₁%, exactly 100(e^{b₁}−1)%. |
| Lin-log model (linear Y, log X) | `\linlogregression` | X>0; a 1% increase in X changes fitted Y by approximately 0.01b₁ units, exactly b₁ ln(1.01). |
| Log-log model (log Y, log X) | `\loglogregression` | X,Y>0; a 1% increase in X changes fitted Y by approximately b₁%. The slope is elasticity. |
| Exact percent change in log-linear model | `\loglinearexactchange` | Exact fitted proportional change for ΔX; log transformation requires positive Y. |
| Simple regression slope F and t relation | `\regressioncorrelationf` | Simple OLS with intercept, null slope zero; F has 1 and n−2 degrees of freedom. |
| Absolute fitted residual | `\regressionabsoluteerror` | Absolute distance from each observed outcome to its fitted value. |
| Sum of OLS residuals with an intercept | `\regressionresidualsumzero` | Algebraic OLS identity when the model includes an intercept. |
| Homoskedastic regression errors | `\regressionhomoscedasticity` | Conditional mean zero and constant conditional variance under classical assumptions. |
| Forecast error variance (s_f²) | `\regressionforecastvariance` | Squared forecast uncertainty; take the square root to get s_f. Uses the sum of squared predictor deviations. |
| Correlation from regression R-squared | `\regressioncorrelationfromrsquared` | Simple OLS with intercept; nonconstant X and Y. |
| Excess returns as regression inputs | `\excessreturnsregressioninputs` | Regress stock excess return on market excess return to estimate slope beta and intercept. |

## 2027 Module 10 regression coverage audit

Source: CFA Institute, 2027 Level I Quantitative Methods, Learning Module 10, *Applications of Simple Linear Regression in Finance*, printed pages 509–572 (PDF pages 519–582 in the audited edition). The equation numbers below are curriculum cross-references. Templates contain mathematical expressions and independently written explanations, not copied prose or worked case studies.

| Numbered equation | Printed page | MathPad query |
|---|---:|---|
| 1: Population model / fitted equation | 515 | `simplelinearregressionmodel` |
| 2: Fitted residual | 517 | `cfaregressionresidual` |
| 3: SSE (expanded) | 518 | `cfaregressionsse` |
| 4: Slope estimate | 518 | `cfaregressionslope` |
| 5: Intercept estimate | 518 | `cfaregressionintercept` |
| 6: Residual sum zero | 518 | `regressionresidualsumzero` |
| 7: Absolute residual | 520 | `regressionabsoluteerror` |
| 8: Constant error variance | 526 | `regressionhomoscedasticity` |
| 9: R² explained / total | 533 | `regressionrsquaredss` |
| 10: R² and Pearson r² | 533 | `coefficientofdeterminationpearson` |
| 11: Slope null and alternative | 533 | `regressionslopehypotheses` |
| 12: MSR | 533 | `regressionmsr` |
| 13: MSE | 534 | `regressionmse` |
| 14: F statistic | 534 | `regressionfstatistic` |
| 15: Standard error of estimate | 535 | `regressionseestnote` |
| 16: Slope t statistic | 536 | `regressionslopett` |
| 17: Slope standard error | 536 | `cfaregressionslopese` |
| 18: Intercept t statistic | 536 | `regressionintercepttt` |
| 19: Intercept standard error | 536 | `regressioninterceptse` |
| 20: Point forecast | 540 | `regressionforecasthat` |
| 21: Prediction-error variance | 540 | `regressionforecastvariance` |
| 22: Forecast standard error | 540 | `regressionforecastse` |
| 23: Individual prediction interval | 541 | `regressionpredictioninterval` |
| 24: Log-linear | 544 | `loglinregression` |
| 25: Linear-log | 546 | `linlogregression` |
| 26: Log-log | 546 | `loglogregression` |
| 27: CAPM expected return | 556 | `capmreturn` |
| 28: CAPM expected excess return | 557 | `capmexpectedexcess` |
| 29: Empirical CAPM regression inputs/model | 557 | `excessreturnsregressioninputs` |

Also included: the ANOVA degrees of freedom, regression coefficient confidence interval, mean-response interval (distinct from an individual prediction interval), error independence, normality, nonconstant variance and serial correlation, exact log-model effects, log-response back-transformation, raw versus excess-return market model, and standalone regression symbols. Search `regression coefficients`, `regression ANOVA`, `regression inference`, `regression assumptions`, `regression diagnostics`, `regression prediction`, `regression functional forms` or `regression symbols`.

### Forecast error variance versus standard error

Search `forecast error variance`, `standard error of forecast`, `sf`, `sf squared`, or `SEE regression prediction` in the formula picker. In an equation, `\regressionforecastvariance` and `\regressionforecastse` retain their existing shortcuts.

- Forecast error variance: $s_f^2=\mathrm{SEE}^2\left[1+\frac{1}{n}+\frac{(X_0-\bar X)^2}{\sum_{i=1}^n(X_i-\bar X)^2}\right]$. The left side is squared.
- Standard error of forecast: $s_f=\mathrm{SEE}\sqrt{1+\frac{1}{n}+\frac{(X_0-\bar X)^2}{\sum_{i=1}^n(X_i-\bar X)^2}}$. This is the square root of the forecast error variance and the quantity multiplied by the critical t for an individual prediction interval.
- SEE is the residual standard error (s_e), X₀ is the new predictor value, and the sum is over the n observed predictors. The additional one is the new observation's uncertainty; omit it only when estimating the conditional mean, not an actual individual response.

### Original example checks

**ANOVA:** suppose n=12, SSE=20, and SSR=80. SST=100, regression df=1, error df=10, total df=11. MSR=80, MSE=2, F=40, R²=0.8 and residual standard error is √2≈1.414. That F statistic equals the squared slope t statistic for a zero-slope test.

**Prediction interval:** for n=10, forecast 15 at the predictor sample mean, residual standard error 2 and a supplied two-sided critical t of 2.306, the forecast standard error is 2√1.1≈2.098. Prediction interval ≈[10.163,19.837]. The mean-response standard error is 2/√10≈0.632 and its confidence interval is narrower, ≈[13.542,16.458].

**Functional form:** with a log-linear slope 0.2, a one-unit change in X implies a 22.14% exact fitted change in Y; the linear approximation is 20%. With linear-log slope 8, a 1% increase in X changes fitted Y by 8 ln(1.01)≈0.0796 units. With log-log slope 0.5, a 10% increase in X gives √1.10−1≈4.88% change in fitted Y. Exponentiating a fitted log response does not generally produce the arithmetic conditional mean without a bias adjustment.
