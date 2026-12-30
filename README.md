# MathPad for Obsidian

**Write equations the way you think them, then edit them visually.** MathPad turns plain text or handwriting into editable LaTeX, autocompletes symbols and probability formulas right inside an equation, and keeps your work in your Markdown notes. Free, open source, and offline.

## Latest release

[1.3.20](https://github.com/tanishdt/obsidian-mathpad/releases/tag/1.3.20)

**Three logarithmic regression models.** Search `log-linear model`, `lin-log model` (or `linear-log model`), or `log-log model` in **MathPad: Find a formula** or the `/formula` menu. Search `log models` for all three together. In the equation editor use `\loglinregression`, `\linlogregression`, or `\loglogregression`. Each preview names the logged variable(s), explains what a change in X means for fitted Y, and uses natural logarithms. For log-linear, +1 unit of X changes fitted Y by approximately 100b₁%; for lin-log, +1% in X changes fitted Y by approximately 0.01b₁ units; for log-log, +1% in X changes fitted Y by approximately b₁% (elasticity). Existing formula IDs, equations, and shortcuts are preserved.

Previous [1.3.19](https://github.com/tanishdt/obsidian-mathpad/releases/tag/1.3.19): **Forecast error variance and standard error.** The two existing regression entries now use the explicit SEE convention and the actual sum of squared predictor deviations. Search **Forecast error variance (s_f²)** or **Standard error of forecast (s_f)**; shortcuts include `sf`, `sf squared`, `SEE regression prediction`, and `\forecasterrorvariance`. Both equation autocomplete and the /formula picker explain the difference before insertion. Existing formula command IDs and aliases are preserved; no duplicate templates or changes to existing notes.

Previous [1.3.18](https://github.com/tanishdt/obsidian-mathpad/releases/tag/1.3.18): **Regression and forecasting.** The offline library now contains 543 entries, including 21 additional formulas and 11 standalone symbols after an audit of all 29 numbered equations in the 2027 CFA Quant regression module. Open **MathPad: Find a formula** and search `regression ANOVA`, `regression inference`, or `regression prediction`; inside an equation, try `\regressionforecastse` or `\regressionpredictioninterval`. The [regression coverage map and original examples](docs/CFA-Quant-formulas.md#2027-module-10-regression-coverage-audit) distinguish the individual prediction interval from the mean-response confidence interval. Existing shortcuts remain available.

Also includes [1.3.17](https://github.com/tanishdt/obsidian-mathpad/releases/tag/1.3.17): insert standalone predicted y (ŷ) using the equation toolbar button or `\yhat` without replacing the rest of your expression. The separate sample mean symbol ȳ (`\ybar`) is unchanged. Automated and MathLive insertion checks passed; native Obsidian testing remains pending.

Previous: [1.3.16](https://github.com/tanishdt/obsidian-mathpad/releases/tag/1.3.16)

**CFA Quant is built in by default.** Type `/formula paired t`, `/formula regression ANOVA`, or `/formula R²` directly in a note and press Enter on the result to insert the formula. Type `/formula` and select the command to open the full preview library. Inside a visual equation, backslash commands such as `\pairedstdev`, `\lefttailz`, `\predictioninterval`, and `\capm` work too. [Topic and command index for all CFA Quant additions](docs/CFA-Quant-formulas.md). The full library works offline. Existing content and normal math shortcuts are retained.

Type `/n choose k` in a note and press **Enter** to insert the stacked binomial coefficient. If Math Symbols 1.3.1 or later has its slash menu enabled, that menu handles the shortcut instead. For the stacked form regardless of plugin settings, search `n choose k` in **MathPad: Find a formula** or type `\nchoosek` in a visual equation.

For factorials, permutations and combinations, open **MathPad: Find a formula** or use a backslash in a visual equation. `\factorial`, `\npr`, and `\ncr` insert the full formulas. Try `\nprsymbol` or `\ncrsymbol` for notation only. Search “permutations” or “combinations” for the with- and without-repetition cases, or type `\union`, `\intersection`, `\complement`, `\given`, or `\conditionalnotation` for probability notation.

For two expressions stacked vertically with **no line or parentheses**, type `\stack` (or `\atop`) inside a visual equation and press **Enter**. Type the top expression, press **Tab**, then type the bottom. In **Find a formula**, search `stack without line` or `top bottom`.

To resize **one inline equation**, choose **Size** in the expanded editor, or open the **Inline equation size** button in the Live Preview equation toolbar. Pick Default, Large, Larger, Extra large, or Huge. The choice is saved in that equation's LaTeX and renders in Reading View, including in Canvas notes. It doesn't resize nearby text or other equations. Choose **Default** to remove the override.

To make finished equations bigger, open **Settings → MathPad → Equation display → Rendered equation size**. Choose 75–200%. It works for inline and block math in notes and Canvas; 100% keeps the original size. No LaTeX is rewritten.

For a square root, type `\sqrt` or `\root` in a visual equation and press Enter, then type under the radical. In **MathPad: Find a formula**, search `√`, `square root`, or `under root`. New equation fields get focus in Canvas even when the card editor restores its caret. Use `\xbar`, `\Xbar`, `\ybar`, and `\Ybar` for the four letter bars, or `\neq` for ≠. This release also includes the inline slash command, Canvas expansion, equation deletion, and the Reading View infinity fix. See [how to insert equations](#start-here-type-an-equation-in-a-note) or browse [all formulas](#all-formulas).

## Start here: type an equation in a note

1. Open an Obsidian note in **Live Preview**.
2. On its own line, type `change in y / change in x /equation`. Choose the `/equation` suggestion and press **Enter**.
3. MathPad reads `change in` as **Δ** and `/` as a fraction. Click the result to edit it in place.

![MathPad demo showing the /equation menu beside the editable fraction Δy over Δx](docs/images/equation-delta-demo.webp)

*Demo note: the typed line on the left becomes editable math on the right.*

$$
\frac{\Delta y}{\Delta x}
$$

```latex
\frac{\Delta y}{\Delta x}
```

Try `(a+b)/(c+d) /equation` for grouped fractions or `x^2 + sqrt(x+1) /equation` for powers and roots.

- **On its own line:** Type `/equation` on an empty line, or append it to a line of plain-text math. Use `/equation block` to convert multiple lines into an aligned equation.
- **Inside a sentence:** Type `/equation inline` where you want the equation. It leaves the rest of the sentence intact and saves the math as `$...$`.
- **In a Canvas text card:** Open the card for editing and use the same slash commands. With MathPad’s visual widgets enabled, the cursor goes inside the new equation. Use **Expand editor** for a larger workspace or **Delete equation** to remove it. The ↗ beside a slash suggestion opens the expanded editor directly.
- **For symbols and formulas:** Type a backslash inside the visual field. Try `\xbar` for x̄, `\ybar` for ȳ, or `\infinity` for ∞. Look up `\correlation` or `\conditionalprobability` to preview and insert a template. Infinity saves as `\infty` so it renders in Reading View too.

The slash menu starts at `/eq`. If another menu intercepts it, use **MathPad: Convert line or selection to equation**.

**[Install with BRAT](#installation)** · **[What you can do](#what-you-can-do)** · **[Custom shorthands](#custom-shorthands)** · **[Symbols and shortcuts](#symbols-and-shortcuts)** · **[All formulas](#all-formulas)** · **[Commands and settings](#commands-and-settings)**

## What you can do

| Want to… | How to do it |
| --- | --- |
| **Write inside a sentence or on its own line** | Click existing `$…$` or `$$…$$` math in Live Preview, or use **Add inline math** or **Add full-line math**. These commands start an expanded math editor. |
| **Convert text while you type** | Use **MathPad: Type formula from text** to focus the **Type it** box and see the visual result as you type. Parentheses group the numerator and denominator. `2x/3y` means `2x` divided by `3y`; use parentheses when the intended grouping matters. Put ordinary text in double quotes. Input containing a backslash is passed through as LaTeX rather than translated from plain text. |
| **Draw an equation** | Open **Draw formula** from the Σ ribbon, command palette or pencil on an equation. Sketch with a mouse, trackpad or stylus. The pad recognizes symbols and spatial structures such as fractions, powers, subscripts, indexed roots and upper/lower limits; click a recognized symbol chip to choose an alternative, or correct it directly in the editable preview. Use **Undo**, **Redo**, **Clear**, **Guidelines**, **Recognize** or **Insert formula**. No handwriting is uploaded. |
| **Build fractions, roots and matrices visually** | `/` starts a fraction, `^` makes an exponent, `_` makes a subscript, and `sqrt` inserts a root in the math field. Right-click for matrix editing or use the on-screen keyboard and navigate between placeholders. |
| **Insert a symbol or a probability formula** | Inside the visual equation field, type `\` and then a command or formula name. Use arrows and **Enter**, or select a row. Probability/statistics templates render a preview before you insert them. This also works in MathPad equation fields in Canvas text cards and embedded notes. |
| **Find a formula from another subject** | Open **MathPad: Find a formula** or the magnifying glass on an equation to search the full offline library by formula name, topic or LaTeX. The library includes descriptions and assumptions. |
| **Cross out matching terms** | In `c + s = I + c`, select `c` or put the cursor immediately after it and click the strikethrough button or press **Ctrl/Cmd+Shift+X**. Both matching terms get `\cancel{c}`. **Shift-click** or **Ctrl/Cmd+Alt+X** crosses out only the selected term. Repeat the action to restore it. This marks terms rather than solving the equation. |
| **Add another row or align a block** | Press **Enter** in a block equation for another aligned row. Use **Align** on the block or in the expanded editor for left, center or right alignment. Center is the default. The setting is stored as a `% mathpad-align: left` style comment inside the LaTeX block, so it applies in the note’s Reading view too. |
| **Open a bigger workspace or a virtual keyboard** | Click **Expand** on an equation or use one of the **Add … math** commands. The keyboard icon shows the MathLive on-screen keyboard. **Ctrl/Cmd+Enter** inserts or saves from the expanded editor or draw pad. |
| **Edit the source instead** | Use the note’s **⋮ → Show raw LaTeX** menu or **MathPad: Show raw LaTeX in notes, or editors again**. Your note stores standard Markdown math with editable LaTeX, not images. |
| **Find help without leaving Obsidian** | Use the Σ ribbon, **Open the guide**, or **Help: how to type math** to search typing shortcuts, keyboard navigation and matrix commands. |

> MathPad is an editor, not a calculator or symbolic solver. Inserting a formula gives you an editable template; it does not evaluate your data.

## Custom shorthands

**MathPad does let you add your own LaTeX typing shorthands.** It does not let you add entries to a standalone slash-symbol picker. Use [Math Symbols for Obsidian](https://github.com/tanishdt/obsidian-math-symbols#readme) for the separate `/` symbol picker and its custom symbols.

In **Settings → MathPad → Shorthands → Your shorthands**, add one line per shortcut:

```text
rr:::\mathbb{R};
xbar:::\bar{x};
vec:::\vec{#cursor};
```

Inside an equation, type `rr`, `xbar`, or `vec`, then press **Space**. Shortcut keys use letters only and are case-sensitive. `#cursor` places the cursor inside an inserted template; `#tab` is also accepted. Enable **Quick Latex shorthands** for the optional built-in preset, or use **Import from Quick Latex** to bring in existing definitions from the vault. The preset is off by default; your own definitions are independent of that toggle. For raw LaTeX between dollar signs, **Shorthands in typed LaTeX → Automatic** defers to an enabled Quick Latex or Latex Suite plugin; choose **On** or **Off** to override.

## Symbols and shortcuts

MathPad has three distinct input surfaces. In the **Type it** box and `/equation` line conversion, use plain text. In a **visual equation**, use built-in MathLive keyboard shortcuts, the virtual keyboard, or `\` commands. Use **Draw formula** for stroke recognition. The handwritten symbol list is intentionally smaller than the typed one.

### Visual equation editor

| Action | Entry point |
| --- | --- |
| Fraction, power, subscript | `/`, `^`, `_` |
| Square root / nth root | `sqrt`, `\sqrt`, **Alt/Option+V** / **Alt/Option+Shift+V** |
| Named LaTeX command | `\` then a name, for example `\alpha`, `\mathbb`, `\bar`, `\cap`, `\cup`, `\mid`, `\sum`, `\int`, `\vec`; **Enter** selects |
| Greek and typed operators | Examples: `alpha`, `beta`, `theta`, `pi`, `Sigma`, `>=`, `<=`, `!=`, `->`, `oo`, `+-` |
| Navigate structures | Arrow keys move the cursor; **Tab** moves to the next placeholder, **Space** exits a group, **Esc** dismisses suggestions or returns to the note depending on focus |
| Build a matrix | Enter the first element between parentheses or square brackets; use **Alt/Option+Tab** for a column and **Alt/Option+Enter** for a row, or right-click to use matrix commands |
| Another aligned row | **Enter** in a block equation, with no suggestion selected |
| Undo/redo drawing | **Ctrl/Cmd+Z** / **Ctrl/Cmd+Shift+Z** when the draw pad is active |

The full **[bundled MathLive symbol and keyboard reference](docs/mathlive-reference.md)** lists its native LaTeX symbols, functions, macros, environments, text shortcuts, default keybindings and on-screen keyboard entries. These are MathLive capabilities used by MathPad, not separate MathPad formula templates. Some shortcuts depend on keyboard layout, platform, and editing mode.

### Plain-text parser

| Category | Exact inputs |
| --- | --- |
| Fractions, roots, grouping | `/`, `sqrt(x)`, `cbrt(x)`, `abs(x)`, `(…)`, `[…]`, `{…}`. A pair of `"` marks keeps words in text. |
| Powers, indices, factorials, primes | `^`, `_`, `!`, `'`; group long exponents/indices, e.g. `x^(n+1)`. |
| Direct operators and punctuation | `+`, `-`, `*` (multiplication dot), `=`, `<`, `>`, `,`, `;`, `:`, vertical bar; `~` produces `\sim`. |
| Other literal characters | `%`, `&`, `#`, `$` are escaped in the LaTeX output. After an integral, compact differentials such as `dx` are recognized. |
| Lowercase Greek names | <code>alpha</code>, <code>beta</code>, <code>gamma</code>, <code>delta</code>, <code>epsilon</code>, <code>zeta</code>, <code>eta</code>, <code>theta</code>, <code>iota</code>, <code>kappa</code>, <code>lambda</code>, <code>mu</code>, <code>nu</code>, <code>xi</code>, <code>pi</code>, <code>rho</code>, <code>sigma</code>, <code>tau</code>, <code>upsilon</code>, <code>phi</code>, <code>chi</code>, <code>psi</code>, <code>omega</code> |
| Uppercase Greek names | <code>Gamma</code>, <code>Delta</code>, <code>Theta</code>, <code>Lambda</code>, <code>Xi</code>, <code>Pi</code>, <code>Sigma</code>, <code>Upsilon</code>, <code>Phi</code>, <code>Psi</code>, <code>Omega</code> |
| Named functions | <code>sin</code>, <code>cos</code>, <code>tan</code>, <code>sec</code>, <code>csc</code>, <code>cot</code>, <code>sinh</code>, <code>cosh</code>, <code>tanh</code>, <code>arcsin</code>, <code>arccos</code>, <code>arctan</code>, <code>log</code>, <code>ln</code>, <code>exp</code>, <code>max</code>, <code>min</code>, <code>det</code>, <code>gcd</code> |

<details>
<summary>All word symbols, phrases and ASCII replacements (42)</summary>

| Type | Becomes |
| --- | --- |
| <code>change in</code> | <code>\Delta</code> |
| <code>difference in</code> | <code>\Delta</code> |
| <code>divided by</code> | <code>/</code> |
| <code>to the power of</code> | <code>^</code> |
| <code>plus or minus</code> | <code>+-</code> |
| <code>less than or equal to</code> | <code>&lt;=</code> |
| <code>greater than or equal to</code> | <code>&gt;=</code> |
| <code>not equal to</code> | <code>!=</code> |
| <code>approximately equal to</code> | <code>~=</code> |
| <code>over</code> | <code>/</code> |
| <code>plus</code> | <code>+</code> |
| <code>minus</code> | <code>-</code> |
| <code>equals</code> | <code>=</code> |
| <code>squared</code> | <code>^2</code> |
| <code>cubed</code> | <code>^3</code> |
| <code>infinity</code> | <code>\infty</code> |
| <code>inf</code> | <code>\infty</code> |
| <code>oo</code> | <code>\infty</code> |
| <code>sum</code> | <code>\sum</code> |
| <code>prod</code> | <code>\prod</code> |
| <code>integral</code> | <code>\int</code> |
| <code>int</code> | <code>\int</code> |
| <code>lim</code> | <code>\lim</code> |
| <code>limit</code> | <code>\lim</code> |
| <code>partial</code> | <code>\partial</code> |
| <code>nabla</code> | <code>\nabla</code> |
| <code>hbar</code> | <code>\hbar</code> |
| <code>times</code> | <code>\times</code> |
| <code>cdot</code> | <code>\cdot</code> |
| <code>approx</code> | <code>\approx</code> |
| <code>therefore</code> | <code>\therefore</code> |
| <code>&lt;-&gt;</code> | <code>\leftrightarrow</code> |
| <code>&lt;=&gt;</code> | <code>\Leftrightarrow</code> |
| <code>...</code> | <code>\ldots</code> |
| <code>=&gt;</code> | <code>\Rightarrow</code> |
| <code>-&gt;</code> | <code>\to</code> |
| <code>&lt;-</code> | <code>\leftarrow</code> |
| <code>&lt;=</code> | <code>\le</code> |
| <code>&gt;=</code> | <code>\ge</code> |
| <code>!=</code> | <code>\ne</code> |
| <code>+-</code> | <code>\pm</code> |
| <code>~=</code> | <code>\approx</code> |

</details>

### Optional Quick Latex preset

Enable **Settings → MathPad → Quick Latex shorthands**, then press **Space** to expand one of these codes.

<details>
<summary>Every built-in shorthand (43)</summary>

| Type | Inserts |
| --- | --- |
| <code>sq</code> | <code>\sqrt{}</code> |
| <code>fr</code> | <code>\frac{#cursor}{}</code> |
| <code>bb</code> | <code>\mathbb{}</code> |
| <code>bf</code> | <code>\mathbf{}</code> |
| <code>te</code> | <code>\text{}</code> |
| <code>inf</code> | <code>\infty</code> |
| <code>cd</code> | <code>\cdot</code> |
| <code>qu</code> | <code>\quad</code> |
| <code>ti</code> | <code>\times</code> |
| <code>al</code> | <code>\alpha</code> |
| <code>be</code> | <code>\beta</code> |
| <code>ga</code> | <code>\gamma</code> |
| <code>Ga</code> | <code>\Gamma</code> |
| <code>de</code> | <code>\delta</code> |
| <code>De</code> | <code>\Delta</code> |
| <code>ep</code> | <code>\epsilon</code> |
| <code>ze</code> | <code>\zeta</code> |
| <code>et</code> | <code>\eta</code> |
| <code>th</code> | <code>\theta</code> |
| <code>Th</code> | <code>\Theta</code> |
| <code>io</code> | <code>\iota</code> |
| <code>ka</code> | <code>\kappa</code> |
| <code>la</code> | <code>\lambda</code> |
| <code>La</code> | <code>\Lambda</code> |
| <code>mu</code> | <code>\mu</code> |
| <code>nu</code> | <code>\nu</code> |
| <code>xi</code> | <code>\xi</code> |
| <code>Xi</code> | <code>\Xi</code> |
| <code>pi</code> | <code>\pi</code> |
| <code>Pi</code> | <code>\Pi</code> |
| <code>rh</code> | <code>\rho</code> |
| <code>si</code> | <code>\sigma</code> |
| <code>Si</code> | <code>\Sigma</code> |
| <code>ta</code> | <code>\tau</code> |
| <code>up</code> | <code>\upsilon</code> |
| <code>Up</code> | <code>\Upsilon</code> |
| <code>ph</code> | <code>\phi</code> |
| <code>Ph</code> | <code>\Phi</code> |
| <code>ch</code> | <code>\chi</code> |
| <code>ps</code> | <code>\psi</code> |
| <code>Ps</code> | <code>\Psi</code> |
| <code>om</code> | <code>\omega</code> |
| <code>Om</code> | <code>\Omega</code> |

</details>

### Handwriting recognition

These are the built-in drawing targets, grouped by kind. The parser combines them into fractions, radicals (including indexed roots), scripts and operator limits. Choose an alternative chip if two drawings look alike.

| Kind | Targets as LaTeX |
| --- | --- |
| digit | <code>0</code>, <code>1</code>, <code>2</code>, <code>3</code>, <code>4</code>, <code>5</code>, <code>6</code>, <code>7</code>, <code>8</code>, <code>9</code> |
| letter | <code>a</code>, <code>b</code>, <code>c</code>, <code>d</code>, <code>e</code>, <code>f</code>, <code>g</code>, <code>h</code>, <code>i</code>, <code>j</code>, <code>k</code>, <code>l</code>, <code>m</code>, <code>n</code>, <code>p</code>, <code>q</code>, <code>r</code>, <code>s</code>, <code>t</code>, <code>u</code>, <code>v</code>, <code>w</code>, <code>x</code>, <code>y</code>, <code>z</code>, <code>A</code>, <code>B</code>, <code>E</code>, <code>F</code>, <code>H</code>, <code>K</code>, <code>L</code>, <code>M</code>, <code>N</code>, <code>P</code>, <code>R</code>, <code>T</code>, <code>V</code>, <code>Y</code>, <code>\infty</code> |
| greek | <code>\alpha</code>, <code>\beta</code>, <code>\gamma</code>, <code>\delta</code>, <code>\theta</code>, <code>\lambda</code>, <code>\mu</code>, <code>\pi</code>, <code>\sigma</code>, <code>\phi</code>, <code>\psi</code>, <code>\omega</code>, <code>\Delta</code>, <code>\Omega</code> |
| bigop | <code>\Sigma</code>, <code>\int</code> |
| operator | <code>+</code>, <code>\times</code>, <code>\div</code>, <code>\pm</code>, <code>&#124;</code>, <code>/</code>, <code>\partial</code>, <code>\nabla</code>, <code>!</code> |
| bar | <code>-</code> |
| relation | <code>=</code>, <code>\ne</code>, <code>&lt;</code>, <code>&gt;</code>, <code>\le</code>, <code>\ge</code>, <code>\approx</code>, <code>\to</code>, <code>\in</code> |
| open | <code>(</code>, <code>[</code> |
| close | <code>)</code>, <code>]</code> |
| radical | <code>\sqrt</code> |
| punctuation | <code>,</code>, <code>.</code> |

## All formulas

MathPad offers three ways to insert a formula:

- **Inside a visual equation:** type `\` then a statistics or probability name. `\standard deviation` shows population (divide by N) first and then sample (divide by n−1). `\correlation` shows sample and population Pearson first. Try `\probability`, `\conditional probability`, `\at least one`, `\binomial`, `\odds`, `\Bayes` or `\expected payoff`. Spaces and hyphens work in formula names.
- **In a note:** type `/formula` to open the full offline library, or type `/formula paired differences` (or another query) and select a result to insert it directly.
- **Predicted y (ŷ):** click the ŷ button on the equation toolbar, search `y hat`, `y-hat`, `ŷ` or `predicted y` in the formula library, or type `\yhat` inside an equation. The sample mean `\ybar` (ȳ) remains a separate symbol.
- **In the offline library:** use **MathPad: Find a formula** for all **543** templates and symbols: the **223 existing probability, statistics, and combinatorics entries**, **223 CFA Quant additions** covering the learning modules (see [CFA Quant index](docs/CFA-Quant-formulas.md)), and **97** additional formulas from algebra through machine learning. This is also where you can read the assumptions associated with each formula.

Open a group below to see every formula and its copyable LaTeX. In the statistics tables, the second column contains the exact command and aliases. More natural names and prefixes also work.

![MathPad autocomplete preview for standard deviation, with population divided by N and sample divided by n−1](docs/images/formula-autocomplete-demo.webp)

*Demo note: compare the rendered formulas in the dropdown before inserting one.*

<details>
<summary>Statistics and probability foundations (42)</summary>

| Formula | Type in equation | LaTeX |
| --- | --- | --- |
| x̄ (lowercase x) | <code>\xbar</code>, <code>\barx</code> | <code>\bar{x}</code> |
| X̄ (uppercase X) | <code>\Xbar</code>, <code>\capitalxbar</code> | <code>\bar{X}</code> |
| ȳ (lowercase y) | <code>\ybar</code>, <code>\bary</code> | <code>\bar{y}</code> |
| Ȳ (uppercase Y) | <code>\Ybar</code>, <code>\capitalybar</code> | <code>\bar{Y}</code> |
| ≠ (not equal to) | <code>\neq</code>, <code>\ne</code>, <code>\notequal</code> | <code>\neq</code> |
| Arithmetic mean | <code>\mean</code>, <code>\arithmeticmean</code>, <code>\average</code> | <code>\bar x=\frac{1}{n}\sum_{i=1}^{n}x_i</code> |
| Weighted mean | <code>\weightedmean</code> | <code>\bar x_w=\frac{\sum_{i=1}^n w_i x_i}{\sum_{i=1}^n w_i}</code> |
| Geometric mean | <code>\geometricmean</code>, <code>\geomean</code> | <code>G=\left(\prod_{i=1}^n x_i\right)^{1/n}</code> |
| Harmonic mean | <code>\harmonicmean</code>, <code>\harmean</code> | <code>H=\frac{n}{\sum_{i=1}^n 1/x_i}</code> |
| Median | <code>\median</code> | <code>\operatorname{Median}(x)=\begin{cases}x_{((n+1)/2)},&amp;n\text{ odd}\\ \frac{x_{(n/2)}+x_{(n/2+1)}}{2},&amp;n\text{ even}\end{cases}</code> |
| Mode | <code>\mode</code>, <code>\statmode</code> | <code>\operatorname{Mode}(x)=\operatorname*{arg\,max}_{a}\sum_{i=1}^n\mathbf{1}_{\{x_i=a\}}</code> |
| Range | <code>\range</code> | <code>\operatorname{Range}(x)=x_{(n)}-x_{(1)}</code> |
| Interquartile range | <code>\iqr</code>, <code>\interquartilerange</code> | <code>\operatorname{IQR}=Q_3-Q_1</code> |
| Empirical quantile (nearest rank) | <code>\quantile</code>, <code>\percentile</code> | <code>Q(p)=x_{(\lceil np\rceil)},\quad 0&lt;p\leq 1</code> |
| Sample variance | <code>\variance</code>, <code>\samplevariance</code> | <code>s_x^2=\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)^2</code> |
| Population variance | <code>\populationvariance</code>, <code>\popvariance</code> | <code>\sigma_x^2=\frac{1}{N}\sum_{i=1}^N(x_i-\mu_x)^2</code> |
| Sample standard deviation | <code>\standarddeviation</code>, <code>\stdev</code>, <code>\samplestdev</code>, <code>\samplestandarddeviation</code>, <code>\samplestddev</code> | <code>s_x=\sqrt{\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)^2}</code> |
| Population standard deviation | <code>\populationstdev</code>, <code>\popstdev</code>, <code>\populationstandarddeviation</code>, <code>\populationstddev</code> | <code>\sigma_x=\sqrt{\frac{1}{N}\sum_{i=1}^N(x_i-\mu_x)^2}</code> |
| Mean absolute deviation about the mean | <code>\mad</code>, <code>\meanabsolutedeviation</code> | <code>\operatorname{MAD}_{\bar x}=\frac{1}{n}\sum_{i=1}^n &#124;x_i-\bar x&#124;</code> |
| Median absolute deviation | <code>\medianabsolutedeviation</code>, <code>\medianad</code> | <code>\operatorname{MAD}_{\tilde x}=\operatorname{Median}_{i}\left&#124;x_i-\tilde x\right&#124;,\quad\tilde x=\operatorname{Median}(x)</code> |
| Sample covariance | <code>\covariance</code>, <code>\samplecovariance</code>, <code>\cov</code> | <code>s_{xy}=\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)(y_i-\bar y)</code> |
| Population covariance | <code>\populationcovariance</code>, <code>\popcovariance</code> | <code>\operatorname{Cov}(X,Y)=\frac{1}{N}\sum_{i=1}^N(x_i-\mu_x)(y_i-\mu_y)</code> |
| Pearson correlation coefficient (sample) | <code>\correlation</code>, <code>\correlationcoefficient</code>, <code>\pearson</code>, <code>\pearsoncorrelation</code>, <code>\corr</code> | <code>r=\frac{\sum_{i=1}^n (x_i-\bar x)(y_i-\bar y)}{\sqrt{\sum_{i=1}^n(x_i-\bar x)^2\sum_{i=1}^n(y_i-\bar y)^2}}</code> |
| Pearson correlation coefficient (population) | <code>\populationcorrelation</code>, <code>\populationrho</code>, <code>\pearsonpopulation</code>, <code>\populationpearsoncorrelation</code> | <code>\rho_{XY}=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}</code> |
| Spearman rank correlation (no ties) | <code>\spearman</code>, <code>\rankcorrelation</code> | <code>r_s=1-\frac{6\sum_{i=1}^n d_i^2}{n(n^2-1)}</code> |
| Downside semivariance about the mean | <code>\semivariance</code>, <code>\downsidevariance</code> | <code>SV=\frac{1}{n}\sum_{i=1}^n\min(0,x_i-\bar x)^2</code> |
| Target semivariance | <code>\targetsemivariance</code>, <code>\downsidetargetvariance</code> | <code>SV_B=\frac{1}{n}\sum_{i=1}^n\min(0,x_i-B)^2</code> |
| Target downside deviation (all observations) | <code>\downsidedeviation</code>, <code>\semideviation</code> | <code>DD_B=\sqrt{\frac{1}{n}\sum_{i=1}^n\min(0,x_i-B)^2}</code> |
| Sample target downside deviation (n−1) | <code>\sampletargetdownsidedeviation</code>, <code>\targetdownsidedeviation</code> | <code>s_{D,B}=\sqrt{\frac{1}{n-1}\sum_{i=1}^n\min(0,x_i-B)^2}</code> |
| Beta coefficient | <code>\betacoefficient</code>, <code>\marketbeta</code> | <code>\beta_i=\frac{\operatorname{Cov}(R_i,R_m)}{\operatorname{Var}(R_m)}</code> |
| Coefficient of variation | <code>\coefficientofvariation</code>, <code>\variationcoefficient</code> | <code>\operatorname{CV}=\frac{s}{\bar x}</code> |
| Z-score standardization | <code>\zscore</code>, <code>\standardscore</code> | <code>z=\frac{x-\mu}{\sigma}</code> |
| Estimated standard error of the mean | <code>\standarderror</code>, <code>\meanstandarderror</code>, <code>\semean</code> | <code>\operatorname{SE}(\bar x)=\frac{s}{\sqrt n}</code> |
| Confidence interval for a mean (t) | <code>\meanconfidenceinterval</code>, <code>\tconfidenceinterval</code> | <code>\bar x\pm t_{1-\alpha/2,n-1}\frac{s}{\sqrt n}</code> |
| One-sample t statistic | <code>\onesamplet</code>, <code>\tscore</code>, <code>\tsample</code> | <code>t=\frac{\bar x-\mu_0}{s/\sqrt n}</code> |
| Moment coefficient of skewness | <code>\skewness</code> | <code>\gamma_1=\frac{\operatorname{E}[(X-\mu)^3]}{\sigma^3}</code> |
| Kurtosis | <code>\kurtosis</code> | <code>\beta_2=\frac{\operatorname{E}[(X-\mu)^4]}{\sigma^4}</code> |
| Excess kurtosis | <code>\excesskurtosis</code> | <code>\gamma_2=\frac{\operatorname{E}[(X-\mu)^4]}{\sigma^4}-3</code> |
| Expected value (discrete) | <code>\expectedvalue</code>, <code>\expectation</code> | <code>\operatorname{E}[X]=\sum_i x_i p_i</code> |
| Variance of a random variable | <code>\randomvariance</code> | <code>\operatorname{Var}(X)=\operatorname{E}[X^2]-(\operatorname{E}[X])^2</code> |
| Conditional probability | <code>\conditionalprobability</code> | <code>P(A\mid B)=\frac{P(A\cap B)}{P(B)}</code> |
| Bayes’ rule | <code>\bayesrule</code>, <code>\bayes</code> | <code>P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}</code> |
| Binomial probability | <code>\binomialprobability</code>, <code>\binomialpmf</code> | <code>P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}</code> |
| Poisson probability | <code>\poissonprobability</code>, <code>\poissonpmf</code> | <code>P(X=k)=\frac{e^{-\lambda}\lambda^k}{k!}</code> |
| Simple linear regression slope | <code>\regressionslope</code>, <code>\olsslope</code> | <code>\hat\beta_1=\frac{\sum_{i=1}^n(x_i-\bar x)(y_i-\bar y)}{\sum_{i=1}^n(x_i-\bar x)^2}</code> |
| Simple linear regression intercept | <code>\regressionintercept</code>, <code>\olsintercept</code> | <code>\hat\beta_0=\bar y-\hat\beta_1\bar x</code> |
| Coefficient of determination | <code>\rsquared</code>, <code>\coefficientofdetermination</code> | <code>R^2=1-\frac{\sum_{i=1}^n(y_i-\hat y_i)^2}{\sum_{i=1}^n(y_i-\bar y)^2}</code> |

</details>

<details>
<summary>Descriptive statistics and association (26)</summary>

| Formula | Type in equation | LaTeX |
| --- | --- | --- |
| Population mean | <code>\populationmean</code> | <code>\mu=\frac{1}{N}\sum_{i=1}^N x_i</code> |
| Root mean square (RMS) | <code>\rootmeansquare</code>, <code>\rms</code>, <code>\quadraticmean</code> | <code>x_{\mathrm{RMS}}=\sqrt{\frac{1}{n}\sum_{i=1}^n x_i^2}</code> |
| Symmetric trimmed mean | <code>\trimmedmean</code> | <code>\bar x_{\mathrm{trim}}=\frac{1}{n-2k}\sum_{i=k+1}^{n-k}x_{(i)}</code> |
| Mean from frequency counts | <code>\frequencymean</code>, <code>\groupedmean</code> | <code>\bar x=\frac{\sum_j f_j x_j}{\sum_j f_j}</code> |
| Median of grouped data (interpolated) | <code>\groupedmedian</code> | <code>\tilde x\approx L+h\frac{n/2-F_{\mathrm{prev}}}{f_{\mathrm{med}}}</code> |
| Quartile deviation | <code>\quartiledeviation</code>, <code>\semiinterquartilerange</code> | <code>QD=\frac{Q_3-Q_1}{2}</code> |
| Tukey outlier fences | <code>\outlierfences</code> | <code>L=Q_1-1.5\operatorname{IQR},\quad U=Q_3+1.5\operatorname{IQR}</code> |
| Sample variance (computational form) | <code>\samplevariancecomputational</code> | <code>s^2=\frac{\sum_i x_i^2-(\sum_i x_i)^2/n}{n-1}</code> |
| Weighted population variance | <code>\weightedpopulationvariance</code> | <code>\sigma_w^2=\frac{\sum_i w_i(x_i-\mu_w)^2}{\sum_i w_i}</code> |
| Sample z-score | <code>\samplezscore</code> | <code>z_i=\frac{x_i-\bar x}{s}</code> |
| Modified z-score (median and MAD) | <code>\robustzscore</code> | <code>M_i=\frac{0.67449(x_i-\tilde x)}{\operatorname{MAD}_{\tilde x}}</code> |
| Sample central moment of order k | <code>\samplecentralmoment</code> | <code>m_k=\frac{1}{n}\sum_{i=1}^n(x_i-\bar x)^k</code> |
| Pearson’s second skewness coefficient | <code>\pearsonsecondskewness</code>, <code>\medianskewness</code> | <code>S_k=\frac{3(\bar x-\tilde x)}{s}</code> |
| Downside semi-deviation about the mean | <code>\meansemideviation</code>, <code>\downsidemeansemideviation</code>, <code>\semistandarddeviation</code> | <code>SD_{\bar x}=\sqrt{\frac{1}{n}\sum_{i=1}^n\min(0,x_i-\bar x)^2}</code> |
| Target semi-deviation (below-target count) | <code>\belowtargetsemideviation</code> | <code>DD_{B,-}=\sqrt{\frac{1}{n_-}\sum_{i:x_i&lt;B}(x_i-B)^2},\quad n_-=\#\{i:x_i&lt;B\}</code> |
| Upside semivariance (all observations) | <code>\uppersemivariance</code> | <code>SV^+=\frac{1}{n}\sum_{i=1}^n\max(0,x_i-\bar x)^2</code> |
| Spearman rank correlation (with ties) | <code>\spearmanmidranks</code>, <code>\spearmanties</code>, <code>\rankcorrelationties</code> | <code>r_s=\operatorname{Corr}\bigl(\operatorname{rank}(X),\operatorname{rank}(Y)\bigr)</code> |
| Kendall rank correlation (tau-b) | <code>\kendalltau</code>, <code>\kendall</code>, <code>\taub</code> | <code>\tau_b=\frac{C-D}{\sqrt{(C+D+T_x)(C+D+T_y)}}</code> |
| Partial correlation controlling for Z | <code>\partialcorrelation</code> | <code>r_{XY\cdot Z}=\frac{r_{XY}-r_{XZ}r_{YZ}}{\sqrt{(1-r_{XZ}^2)(1-r_{YZ}^2)}}</code> |
| Point-biserial correlation | <code>\pointbiserial</code> | <code>r_{pb}=\frac{\bar y_1-\bar y_0}{s_{Y,n}}\sqrt{pq}</code> |
| Phi coefficient (2×2 association) | <code>\phicoefficient</code> | <code>\phi=\frac{ad-bc}{\sqrt{(a+b)(c+d)(a+c)(b+d)}}</code> |
| Cramér’s V | <code>\cramersv</code> | <code>V=\sqrt{\frac{\chi^2}{n\min(r-1,c-1)}}</code> |
| Simple regression R² from Pearson r | <code>\coefficientofdeterminationpearson</code> | <code>R^2=r_{XY}^2</code> |
| Pearson correlation t test | <code>\correlationttest</code>, <code>\pearsoncorrelationtest</code> | <code>t=r\sqrt{\frac{n-2}{1-r^2}},\quad \nu=n-2</code> |
| Fisher z transform of a correlation | <code>\fisherztransform</code>, <code>\fisherz</code> | <code>z_r=\frac{1}{2}\ln\!\left(\frac{1+r}{1-r}\right),\quad \operatorname{SE}(z_r)\approx\frac{1}{\sqrt{n-3}}</code> |
| Pearson correlation confidence interval (Fisher) | <code>\correlationconfidenceinterval</code>, <code>\fisherconfidenceinterval</code> | <code>\tanh\!\left(z_r\pm\frac{z_{1-\alpha/2}}{\sqrt{n-3}}\right)</code> |

</details>

<details>
<summary>Probability and distributions (58)</summary>

| Formula | Type in equation | LaTeX |
| --- | --- | --- |
| Probability with equally likely outcomes | <code>\equallylikely</code>, <code>\classicalprobability</code>, <code>\samplespaceprobability</code> | <code>P(A)=\frac{&#124;A&#124;}{&#124;\Omega&#124;}</code> |
| Empirical probability (relative frequency) | <code>\empiricalprobability</code>, <code>\relativefrequencyprobability</code> | <code>\widehat{P}(A)=\frac{n_A}{n}</code> |
| Addition rule for mutually exclusive events | <code>\mutuallyexclusive</code>, <code>\disjointevents</code>, <code>\mutuallyexclusiveaddition</code> | <code>P(A\cup B)=P(A)+P(B),\quad A\cap B=\varnothing</code> |
| Marginal probability from joint probabilities | <code>\marginalprobability</code>, <code>\marginalization</code> | <code>P(A)=\sum_{i=1}^{k}P(A\cap B_i)</code> |
| Probability that neither event occurs | <code>\neitherprobability</code>, <code>\neither</code>, <code>\demorgan</code> | <code>P(A^{\mathrm{c}}\cap B^{\mathrm{c}})=1-P(A\cup B)</code> |
| Probability that exactly one of two events occurs | <code>\exactlyone</code>, <code>\exclusiveorprobability</code>, <code>\xorprobability</code> | <code>P(A\mathbin{\triangle} B)=P(A)+P(B)-2P(A\cap B)</code> |
| Probability of at least one independent event | <code>\independentatleastone</code>, <code>\atleastoneevent</code>, <code>\atleastone</code> | <code>P\!\left(\bigcup_{i=1}^n A_i\right)=1-\prod_{i=1}^n\bigl(1-P(A_i)\bigr)</code> |
| Probability chain rule (three events) | <code>\probabilitychainrule</code>, <code>\chainruleprobability</code>, <code>\jointchainrule</code> | <code>P(A\cap B\cap C)=P(A)P(B\mid A)P(C\mid A\cap B)</code> |
| Addition rule for three events | <code>\threeeventunion</code>, <code>\threeeventaddition</code>, <code>\threeeventinclusionexclusion</code> | <code>P(A\cup B\cup C)=P(A)+P(B)+P(C)-P(A\cap B)-P(A\cap C)-P(B\cap C)+P(A\cap B\cap C)</code> |
| Odds in favor from probability | <code>\oddsfromprobability</code>, <code>\probabilitytoodds</code>, <code>\oddsinfavor</code> | <code>\operatorname{Odds}(A)=\frac{P(A)}{1-P(A)}</code> |
| Probability from odds in favor | <code>\probabilityfromodds</code>, <code>\oddstoprobability</code> | <code>P(A)=\frac{a}{a+b}</code> |
| Bayes’ rule in odds form | <code>\bayesodds</code>, <code>\posteriorodds</code>, <code>\priorodds</code> | <code>\frac{P(A\mid B)}{P(A^{\mathrm{c}}\mid B)}=\frac{P(A)}{P(A^{\mathrm{c}})}\frac{P(B\mid A)}{P(B\mid A^{\mathrm{c}})}</code> |
| Expected payoff from scenarios | <code>\expectedpayoff</code>, <code>\scenarioreturn</code>, <code>\expectedreturn</code> | <code>\operatorname{E}[R]=\sum_{i=1}^n p_i R_i,\quad \sum_{i=1}^n p_i=1</code> |
| Variance from scenario probabilities | <code>\scenariovariance</code>, <code>\probabilityweightedvariance</code>, <code>\returnvariance</code> | <code>\operatorname{Var}(R)=\sum_{i=1}^n p_i\bigl(R_i-\operatorname{E}[R]\bigr)^2</code> |
| Covariance from joint scenario probabilities | <code>\scenariocovariance</code>, <code>\jointscenariocovariance</code>, <code>\probabilityweightedcovariance</code> | <code>\operatorname{Cov}(X,Y)=\sum_{i=1}^n p_i\bigl(x_i-\operatorname{E}[X]\bigr)\bigl(y_i-\operatorname{E}[Y]\bigr)</code> |
| Discrete probability mass function | <code>\probabilitymass</code>, <code>\probabilitymassfunction</code>, <code>\discretepmf</code> | <code>p_X(x)=P(X=x),\quad p_X(x)\ge0,\quad\sum_x p_X(x)=1</code> |
| Continuous probability from a PDF or CDF | <code>\probabilityinterval</code>, <code>\cdfinterval</code>, <code>\areaunderpdf</code> | <code>P(a&lt;X\le b)=\int_a^b f_X(x)\,dx=F_X(b)-F_X(a)</code> |
| Cumulative distribution function (CDF) | <code>\cumulativedistribution</code>, <code>\cumulativedistributionfunction</code>, <code>\cdf</code> | <code>F_X(x)=P(X\le x)</code> |
| Binomial cumulative probability (at most k) | <code>\binomialcdf</code>, <code>\binomialatmost</code>, <code>\cumulativebinomial</code> | <code>P(X\le k)=\sum_{i=0}^{k}\binom{n}{i}p^i(1-p)^{n-i}</code> |
| Binomial probability (at least k) | <code>\binomialatleast</code>, <code>\binomialtail</code> | <code>P(X\ge k)=1-\sum_{i=0}^{k-1}\binom{n}{i}p^i(1-p)^{n-i}</code> |
| Binomial probability (at least one success) | <code>\binomialatleastone</code>, <code>\atleastonesuccess</code> | <code>P(X\ge1)=1-(1-p)^n</code> |
| Factorial | <code>\factorial</code> | <code>n!=n(n-1)\cdots 1,\quad 0!=1</code> |
| Addition principle of counting | <code>\countingaddition</code> | <code>N=n_1+n_2+\cdots+n_k</code> |
| Permutations with repetition | <code>\permutationswithrepetition</code> | <code>N=n^r</code> |
| Permutations with identical items | <code>\permutationswithidenticalitems</code> | <code>N=\frac{n!}{n_1!\cdots n_k!},\quad \sum_{i=1}^k n_i=n</code> |
| Circular permutations (rotations identical) | <code>\circularpermutations</code> | <code>N=(n-1)!</code> |
| Relationship between permutations and combinations | <code>\permutationcombinationrelationship</code> | <code>{}_nP_r=r!\,{}_nC_r</code> |
| Combination symmetry | <code>\combinationcomplementidentity</code> | <code>\binom{n}{r}=\binom{n}{n-r}</code> |
| ! (factorial symbol) | <code>\factorialsymbol</code> | <code>!</code> |
| ∪ (union / OR) | <code>\union</code> | <code>\cup</code> |
| ∩ (intersection / AND) | <code>\intersection</code> | <code>\cap</code> |
| Aᶜ (event complement / NOT) | <code>\complement</code> | <code>A^{\mathrm{c}}</code> |
| &#124; (given / conditioning bar) | <code>\given</code> | <code>\mid</code> |
| Ω (sample space) | <code>\samplespace</code> | <code>\Omega</code> |
| ∅ (empty set) | <code>\emptyset</code> | <code>\varnothing</code> |
| P(A) (probability notation) | <code>\probabilitynotation</code> | <code>P(A)</code> |
| P(A &#124; B) (conditional probability notation) | <code>\conditionalnotation</code> | <code>P(A\mid B)</code> |
| nPr (permutation notation) | <code>\permutationnotation</code> | <code>{}_nP_r</code> |
| nCr (combination notation) | <code>\combinationnotation</code> | <code>{}_nC_r</code> |
| n choose r (binomial coefficient) | <code>\binomialcoefficient</code>, <code>\nchoosek</code> | <code>\binom{n}{k}</code> |
| Fundamental counting principle | <code>\countingrule</code>, <code>\countingprinciple</code>, <code>\multiplicationcountingrule</code> | <code>N=n_1n_2\cdots n_k</code> |
| Permutations without replacement | <code>\permutations</code>, <code>\npr</code> | <code>{}_nP_r=\frac{n!}{(n-r)!}</code> |
| Combinations without replacement | <code>\combinations</code>, <code>\ncr</code> | <code>{}_nC_r=\binom{n}{r}=\frac{n!}{r!(n-r)!}</code> |
| Combinations with repetition | <code>\combinationswithrepetition</code>, <code>\starsandbars</code> | <code>\binom{n+r-1}{r}</code> |
| Multinomial coefficient | <code>\multinomialcoefficient</code> | <code>\binom{n}{n_1,\ldots,n_k}=\frac{n!}{\prod_{j=1}^k n_j!},\quad \sum_j n_j=n</code> |
| Probability addition rule (union) | <code>\additionrule</code>, <code>\unionprobability</code>, <code>\inclusionexclusion</code> | <code>P(A\cup B)=P(A)+P(B)-P(A\cap B)</code> |
| Probability complement rule | <code>\complementrule</code>, <code>\complementprobability</code> | <code>P(A^{\mathrm{c}})=1-P(A)</code> |
| Probability multiplication rule | <code>\multiplicationrule</code>, <code>\jointprobability</code> | <code>P(A\cap B)=P(A\mid B)P(B)</code> |
| Intersection of independent events | <code>\independentprobability</code> | <code>P(A\cap B)=P(A)P(B)</code> |
| Law of total probability | <code>\totalprobability</code> | <code>P(A)=\sum_{i=1}^k P(A\mid B_i)P(B_i)</code> |
| Bayes’ rule with a partition | <code>\bayespartition</code> | <code>P(B_j\mid A)=\frac{P(A\mid B_j)P(B_j)}{\sum_i P(A\mid B_i)P(B_i)}</code> |
| Expected value (continuous) | <code>\continuousmean</code>, <code>\continuousexpectation</code> | <code>\operatorname{E}[X]=\int_{-\infty}^{\infty}x f_X(x)\,dx</code> |
| Law of total expectation | <code>\totalexpectation</code> | <code>\operatorname{E}[X]=\operatorname{E}[\operatorname{E}[X\mid Y]]</code> |
| Law of total variance | <code>\totalvariance</code> | <code>\operatorname{Var}(X)=\operatorname{E}[\operatorname{Var}(X\mid Y)]+\operatorname{Var}(\operatorname{E}[X\mid Y])</code> |
| Variance of a sum | <code>\varianceofsum</code> | <code>\operatorname{Var}(X+Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)+2\operatorname{Cov}(X,Y)</code> |
| Variance of a linear combination | <code>\varianceoflinearcombination</code>, <code>\portfoliovariance</code> | <code>\operatorname{Var}(a^\top X)=a^\top\Sigma a</code> |
| Covariance expectation identity | <code>\covarianceidentity</code> | <code>\operatorname{Cov}(X,Y)=\operatorname{E}[XY]-\operatorname{E}[X]\operatorname{E}[Y]</code> |
| Normal distribution PDF | <code>\normalpdf</code>, <code>\gaussian</code>, <code>\normaldensity</code> | <code>f(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\left(-\frac{(x-\mu)^2}{2\sigma^2}\right)</code> |
| Normal distribution CDF | <code>\normalcdf</code> | <code>P(X\le x)=\Phi\!\left(\frac{x-\mu}{\sigma}\right)</code> |
| Student t distribution PDF | <code>\studenttpdf</code>, <code>\studenttdistribution</code> | <code>f(t)=\frac{\Gamma((\nu+1)/2)}{\sqrt{\nu\pi}\,\Gamma(\nu/2)}\left(1+\frac{t^2}{\nu}\right)^{-(\nu+1)/2}</code> |
| Chi-square distribution PDF | <code>\chisquaredpdf</code>, <code>\chisquaredistribution</code> | <code>f(x)=\frac{x^{\nu/2-1}e^{-x/2}}{2^{\nu/2}\Gamma(\nu/2)},\quad x&gt;0</code> |
| F distribution PDF | <code>\fdistributionpdf</code> | <code>f(x)=\frac{(d_1/d_2)^{d_1/2}x^{d_1/2-1}}{B(d_1/2,d_2/2)(1+d_1x/d_2)^{(d_1+d_2)/2}},\quad x&gt;0</code> |
| Bernoulli distribution PMF | <code>\bernoullipmf</code>, <code>\bernoulli</code> | <code>P(X=x)=p^x(1-p)^{1-x},\quad x\in\{0,1\}</code> |
| Binomial mean and variance | <code>\binomialmoments</code> | <code>\operatorname{E}[X]=np,\quad \operatorname{Var}(X)=np(1-p)</code> |
| Poisson mean and variance | <code>\poissonmoments</code> | <code>\operatorname{E}[X]=\operatorname{Var}(X)=\lambda</code> |
| Geometric distribution PMF | <code>\geometricpmf</code>, <code>\geometricdistribution</code> | <code>P(X=k)=(1-p)^{k-1}p,\quad k=1,2,\ldots</code> |
| Negative binomial distribution PMF | <code>\negativebinomialpmf</code>, <code>\negativebinomial</code> | <code>P(X=k)=\binom{k-1}{r-1}p^r(1-p)^{k-r},\quad k=r,r+1,\ldots</code> |
| Hypergeometric distribution PMF | <code>\hypergeometricpmf</code>, <code>\hypergeometric</code> | <code>P(X=k)=\frac{\binom{K}{k}\binom{N-K}{n-k}}{\binom{N}{n}}</code> |
| Multinomial distribution PMF | <code>\multinomialpmf</code> | <code>P(X_1=x_1,\ldots,X_k=x_k)=\frac{n!}{\prod_i x_i!}\prod_i p_i^{x_i}</code> |
| Continuous uniform distribution PDF | <code>\uniformpdf</code>, <code>\uniformdistribution</code> | <code>f(x)=\frac{1}{b-a},\quad a\le x\le b</code> |
| Continuous uniform mean and variance | <code>\uniformmoments</code> | <code>\operatorname{E}[X]=\frac{a+b}{2},\quad\operatorname{Var}(X)=\frac{(b-a)^2}{12}</code> |
| Exponential distribution PDF | <code>\exponentialpdf</code>, <code>\exponentialdistribution</code> | <code>f(x)=\lambda e^{-\lambda x},\quad x\ge0</code> |
| Exponential distribution CDF | <code>\exponentialcdf</code> | <code>F(x)=1-e^{-\lambda x},\quad x\ge0</code> |
| Gamma distribution PDF (shape and rate) | <code>\gammapdf</code>, <code>\gammadistribution</code> | <code>f(x)=\frac{\beta^\alpha}{\Gamma(\alpha)}x^{\alpha-1}e^{-\beta x},\quad x&gt;0</code> |
| Beta distribution PDF | <code>\betapdf</code>, <code>\betadistribution</code> | <code>f(x)=\frac{x^{\alpha-1}(1-x)^{\beta-1}}{B(\alpha,\beta)},\quad 0&lt;x&lt;1</code> |
| Lognormal distribution PDF | <code>\lognormalpdf</code>, <code>\lognormaldistribution</code> | <code>f(x)=\frac{1}{x\sigma\sqrt{2\pi}}\exp\!\left(-\frac{(\ln x-\mu)^2}{2\sigma^2}\right),\quad x&gt;0</code> |
| Weibull distribution PDF | <code>\weibullpdf</code>, <code>\weibulldistribution</code> | <code>f(x)=\frac{k}{\lambda}\left(\frac{x}{\lambda}\right)^{k-1}e^{-(x/\lambda)^k},\quad x&gt;0</code> |

</details>

<details>
<summary>Sampling, inference, and nonparametric tests (33)</summary>

| Formula | Type in equation | LaTeX |
| --- | --- | --- |
| Central limit theorem (sample mean) | <code>\centraltheorem</code>, <code>\centrallimittheorem</code> | <code>\frac{\sqrt{n}(\bar X_n-\mu)}{\sigma}\xrightarrow{d}\mathcal{N}(0,1)</code> |
| Standard error of the mean (known σ) | <code>\populationmeanstandarderror</code> | <code>\operatorname{SE}(\bar X)=\frac{\sigma}{\sqrt n}</code> |
| Finite population correction for SE | <code>\finitepopulationcorrection</code>, <code>\fpc</code> | <code>\operatorname{SE}(\bar X)=\frac{\sigma}{\sqrt n}\sqrt{\frac{N-n}{N-1}}</code> |
| Estimated standard error of a proportion | <code>\proportionstandarderror</code> | <code>\operatorname{SE}(\hat p)=\sqrt{\frac{\hat p(1-\hat p)}{n}}</code> |
| Confidence interval for a mean (known σ) | <code>\meanzinterval</code> | <code>\bar x\pm z_{1-\alpha/2}\frac{\sigma}{\sqrt n}</code> |
| Welch two-sample t statistic | <code>\welcht</code>, <code>\twosamplet</code>, <code>\unequalvariancettest</code> | <code>t=\frac{(\bar x_1-\bar x_2)-\Delta_0}{\sqrt{s_1^2/n_1+s_2^2/n_2}}</code> |
| Welch–Satterthwaite degrees of freedom | <code>\welchdegreesoffreedom</code>, <code>\welchdf</code>, <code>\satterthwaite</code> | <code>\nu\approx\frac{(s_1^2/n_1+s_2^2/n_2)^2}{(s_1^2/n_1)^2/(n_1-1)+(s_2^2/n_2)^2/(n_2-1)}</code> |
| Confidence interval for two means (Welch) | <code>\welchinterval</code> | <code>(\bar x_1-\bar x_2)\pm t_{1-\alpha/2,\nu}\sqrt{s_1^2/n_1+s_2^2/n_2}</code> |
| Paired t statistic | <code>\pairedt</code>, <code>\pairedttest</code> | <code>t=\frac{\bar d-\Delta_0}{s_d/\sqrt n},\quad \nu=n-1</code> |
| Confidence interval for paired differences | <code>\pairedinterval</code> | <code>\bar d\pm t_{1-\alpha/2,n-1}\frac{s_d}{\sqrt n}</code> |
| Pooled sample variance | <code>\pooledvariance</code> | <code>s_p^2=\frac{(n_1-1)s_1^2+(n_2-1)s_2^2}{n_1+n_2-2}</code> |
| Pooled two-sample t statistic | <code>\pooledttest</code>, <code>\equalvariancettest</code> | <code>t=\frac{(\bar x_1-\bar x_2)-\Delta_0}{s_p\sqrt{1/n_1+1/n_2}},\quad \nu=n_1+n_2-2</code> |
| One-sample z statistic for a mean | <code>\onesamplez</code> | <code>z=\frac{\bar x-\mu_0}{\sigma/\sqrt n}</code> |
| One-proportion z statistic | <code>\oneproportionz</code> | <code>z=\frac{\hat p-p_0}{\sqrt{p_0(1-p_0)/n}}</code> |
| Two-proportion z statistic (pooled) | <code>\twoproportionz</code> | <code>z=\frac{\hat p_1-\hat p_2}{\sqrt{\hat p(1-\hat p)(1/n_1+1/n_2)}},\quad\hat p=\frac{x_1+x_2}{n_1+n_2}</code> |
| Wilson score interval for a proportion | <code>\wilsoninterval</code>, <code>\wilsonscore</code> | <code>\frac{\hat p+z^2/(2n)\pm z\sqrt{\hat p(1-\hat p)/n+z^2/(4n^2)}}{1+z^2/n}</code> |
| Wald confidence interval for a proportion | <code>\waldproportioninterval</code> | <code>\hat p\pm z_{1-\alpha/2}\sqrt{\hat p(1-\hat p)/n}</code> |
| Pearson chi-square statistic | <code>\chisquaredtest</code>, <code>\chisquaretest</code>, <code>\pearsonchisquare</code> | <code>\chi^2=\sum_i\frac{(O_i-E_i)^2}{E_i}</code> |
| Chi-square independence expected counts | <code>\chiindependenceexpected</code> | <code>E_{ij}=\frac{R_i C_j}{n},\quad \nu=(r-1)(c-1)</code> |
| Chi-square test for population variance | <code>\variancechisquaretest</code> | <code>\chi^2=\frac{(n-1)s^2}{\sigma_0^2},\quad \nu=n-1</code> |
| Confidence interval for population variance | <code>\varianceconfidenceinterval</code> | <code>\left[\frac{(n-1)s^2}{\chi^2_{1-\alpha/2,n-1}},\frac{(n-1)s^2}{\chi^2_{\alpha/2,n-1}}\right]</code> |
| F test for a variance ratio | <code>\ftestvariance</code> | <code>F=\frac{s_1^2/s_2^2}{\sigma_1^2/\sigma_2^2},\quad (\nu_1,\nu_2)=(n_1-1,n_2-1)</code> |
| One-way ANOVA F statistic | <code>\anova</code>, <code>\onewayanova</code>, <code>\anovaf</code> | <code>F=\frac{SS_{\mathrm{between}}/(k-1)}{SS_{\mathrm{within}}/(n-k)}</code> |
| ANOVA between-group sum of squares | <code>\anovabetween</code> | <code>SS_{\mathrm{between}}=\sum_{j=1}^k n_j(\bar x_j-\bar x)^2</code> |
| ANOVA within-group sum of squares | <code>\anovawithin</code> | <code>SS_{\mathrm{within}}=\sum_{j=1}^k\sum_{i=1}^{n_j}(x_{ij}-\bar x_j)^2</code> |
| Mann–Whitney U statistic (group 1) | <code>\mannwhitney</code>, <code>\wilcoxonranksum</code> | <code>U_1=R_1-\frac{n_1(n_1+1)}{2}</code> |
| Wilcoxon signed-rank statistic W⁺ | <code>\wilcoxonsignedrank</code>, <code>\signedrank</code> | <code>W^+=\sum_{i:d_i&gt;0}R_i</code> |
| Kruskal–Wallis H (before tie correction) | <code>\kruskalwallis</code> | <code>H=\frac{12}{n(n+1)}\sum_{j=1}^k\frac{R_j^2}{n_j}-3(n+1)</code> |
| Cohen’s d for independent groups | <code>\cohensd</code> | <code>d=\frac{\bar x_1-\bar x_2}{s_p}</code> |
| Odds ratio (2×2) | <code>\oddsratio</code> | <code>\operatorname{OR}=\frac{ad}{bc}</code> |
| Relative risk (2×2) | <code>\relativerisk</code> | <code>\operatorname{RR}=\frac{a/(a+b)}{c/(c+d)}</code> |
| Sample size for a mean (margin of error) | <code>\samplesizemean</code> | <code>n=\left\lceil\left(\frac{z_{1-\alpha/2}\sigma}{E}\right)^2\right\rceil</code> |
| Sample size for a proportion (margin of error) | <code>\samplesizeproportion</code> | <code>n=\left\lceil\frac{z_{1-\alpha/2}^2p^*(1-p^*)}{E^2}\right\rceil</code> |

</details>

<details>
<summary>Regression, forecasting, and applied risk (25)</summary>

| Formula | Type in equation | LaTeX |
| --- | --- | --- |
| Simple linear regression fitted value | <code>\regressionprediction</code> | <code>\hat y_i=\hat\beta_0+\hat\beta_1x_i</code> |
| Regression residual | <code>\regressionresidual</code> | <code>e_i=y_i-\hat y_i</code> |
| Residual sum of squares | <code>\residualsumofsquares</code>, <code>\sse</code>, <code>\rss</code> | <code>\operatorname{RSS}=\sum_{i=1}^n(y_i-\hat y_i)^2</code> |
| Total sum of squares | <code>\totalsumofsquares</code>, <code>\sst</code>, <code>\tss</code> | <code>\operatorname{TSS}=\sum_{i=1}^n(y_i-\bar y)^2</code> |
| Residual standard error | <code>\regressionstderr</code>, <code>\residualstandarderror</code>, <code>\regressionstandarderror</code> | <code>s_e=\sqrt{\frac{\operatorname{RSS}}{n-p-1}}</code> |
| Standard error of a simple regression slope | <code>\regressionslopese</code> | <code>\operatorname{SE}(\hat\beta_1)=\frac{s_e}{\sqrt{\sum_i(x_i-\bar x)^2}}</code> |
| Adjusted R² | <code>\adjustedrsquared</code> | <code>\bar R^2=1-(1-R^2)\frac{n-1}{n-p-1}</code> |
| Ordinary least squares coefficients (matrix) | <code>\olsnormal</code>, <code>\ols</code>, <code>\normalequation</code> | <code>\hat\beta=(X^\top X)^{-1}X^\top y</code> |
| Logistic regression probability | <code>\logisticregression</code>, <code>\logisticprobability</code>, <code>\sigmoidregression</code> | <code>p=\frac{1}{1+\exp[-(\beta_0+x^\top\beta)]}</code> |
| Logit (log-odds) | <code>\logit</code>, <code>\logodds</code> | <code>\operatorname{logit}(p)=\ln\frac{p}{1-p}</code> |
| Root mean squared error (RMSE) | <code>\rmse</code> | <code>\operatorname{RMSE}=\sqrt{\frac{1}{n}\sum_i(y_i-\hat y_i)^2}</code> |
| Mean absolute error (MAE) | <code>\mae</code> | <code>\operatorname{MAE}=\frac{1}{n}\sum_i&#124;y_i-\hat y_i&#124;</code> |
| Mean squared error (prediction) | <code>\meansquarederror</code> | <code>\operatorname{MSE}=\frac{1}{n}\sum_i(y_i-\hat y_i)^2</code> |
| Log-likelihood for independent observations | <code>\loglikelihood</code> | <code>\ell(\theta)=\sum_{i=1}^n\ln f_\theta(x_i)</code> |
| Akaike information criterion (AIC) | <code>\aic</code> | <code>\operatorname{AIC}=2k-2\ell(\hat\theta)</code> |
| Bayesian information criterion (BIC) | <code>\bic</code> | <code>\operatorname{BIC}=k\ln n-2\ell(\hat\theta)</code> |
| Sample autocorrelation at lag k | <code>\autocorrelation</code>, <code>\acf</code> | <code>\hat\rho_k=\frac{\sum_{t=k+1}^n(x_t-\bar x)(x_{t-k}-\bar x)}{\sum_{t=1}^n(x_t-\bar x)^2}</code> |
| Simple trailing moving average | <code>\movingaverage</code>, <code>\sma</code> | <code>\operatorname{MA}_t=\frac{1}{m}\sum_{i=0}^{m-1}x_{t-i}</code> |
| Simple exponential smoothing | <code>\exponentialsmoothing</code>, <code>\ema</code> | <code>\ell_t=\alpha x_t+(1-\alpha)\ell_{t-1},\quad \hat x_{t+1\mid t}=\ell_t</code> |
| Expected portfolio return | <code>\expectedportfolio</code> | <code>\operatorname{E}[R_p]=\sum_i w_i\operatorname{E}[R_i]</code> |
| Two-asset portfolio variance | <code>\twoassetvariance</code> | <code>\sigma_p^2=w_1^2\sigma_1^2+w_2^2\sigma_2^2+2w_1w_2\rho_{12}\sigma_1\sigma_2</code> |
| Sharpe ratio | <code>\sharperatio</code>, <code>\sharpe</code> | <code>S=\frac{\operatorname{E}[R_p-R_f]}{\operatorname{SD}(R_p-R_f)}</code> |
| Sortino ratio (all-observations downside deviation) | <code>\sortinoratio</code>, <code>\sortino</code> | <code>\operatorname{Sortino}=\frac{\bar R_p-B}{\sqrt{\frac{1}{n}\sum_i\min(0,R_{p,i}-B)^2}}</code> |
| Tracking error (sample SD of active return) | <code>\trackingerror</code> | <code>TE=\sqrt{\frac{1}{n-1}\sum_{i=1}^n(a_i-\bar a)^2},\quad a_i=R_{p,i}-R_{b,i}</code> |
| Information ratio | <code>\informationratio</code> | <code>IR=\frac{\bar R_p-\bar R_b}{TE}</code> |

</details>

<details>
<summary>Algebra (9)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Quadratic formula | <code>x = \frac{-b \pm \sqrt{b^{2} - 4ac}}{2a}</code> |
| Difference of squares | <code>a^{2} - b^{2} = (a - b)(a + b)</code> |
| Binomial theorem | <code>(x + y)^{n} = \sum_{k=0}^{n} \binom{n}{k} x^{n-k} y^{k}</code> |
| Geometric series | <code>\sum_{k=0}^{n-1} a r^{k} = a \frac{1 - r^{n}}{1 - r}</code> |
| Infinite geometric series | <code>\sum_{k=0}^{\infty} a r^{k} = \frac{a}{1 - r}</code> |
| Arithmetic series | <code>\sum_{k=1}^{n} k = \frac{n(n + 1)}{2}</code> |
| Sum of squares | <code>\sum_{k=1}^{n} k^{2} = \frac{n(n + 1)(2n + 1)}{6}</code> |
| Logarithm change of base | <code>\log_{b}(x) = \frac{\ln(x)}{\ln(b)}</code> |
| AM-GM inequality | <code>\frac{x_{1} + x_{2} + \dots + x_{n}}{n} \ge \sqrt[n]{x_{1} x_{2} \cdots x_{n}}</code> |

</details>

<details>
<summary>Complex (3)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Euler's identity | <code>e^{i\pi} + 1 = 0</code> |
| Euler's formula | <code>e^{i\theta} = \cos(\theta) + i\sin(\theta)</code> |
| De Moivre's theorem | <code>(\cos\theta + i\sin\theta)^{n} = \cos(n\theta) + i\sin(n\theta)</code> |

</details>

<details>
<summary>Geometry (9)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Pythagorean theorem | <code>a^{2} + b^{2} = c^{2}</code> |
| Area of a circle | <code>A = \pi r^{2}</code> |
| Circumference of a circle | <code>C = 2\pi r</code> |
| Volume of a sphere | <code>V = \frac{4}{3}\pi r^{3}</code> |
| Surface area of a sphere | <code>A = 4\pi r^{2}</code> |
| Volume of a cylinder | <code>V = \pi r^{2} h</code> |
| Volume of a cone | <code>V = \frac{1}{3}\pi r^{2} h</code> |
| Heron's formula | <code>A = \sqrt{s(s-a)(s-b)(s-c)}, \quad s = \frac{a+b+c}{2}</code> |
| Euclidean distance | <code>d = \sqrt{(x_{2} - x_{1})^{2} + (y_{2} - y_{1})^{2}}</code> |

</details>

<details>
<summary>Trigonometry (7)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Law of cosines | <code>c^{2} = a^{2} + b^{2} - 2ab\cos(C)</code> |
| Law of sines | <code>\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}</code> |
| Pythagorean trig identity | <code>\sin^{2}(\theta) + \cos^{2}(\theta) = 1</code> |
| Double-angle sine | <code>\sin(2\theta) = 2\sin(\theta)\cos(\theta)</code> |
| Double-angle cosine | <code>\cos(2\theta) = \cos^{2}(\theta) - \sin^{2}(\theta)</code> |
| Sine angle addition | <code>\sin(\alpha \pm \beta) = \sin\alpha\cos\beta \pm \cos\alpha\sin\beta</code> |
| Cosine angle addition | <code>\cos(\alpha \pm \beta) = \cos\alpha\cos\beta \mp \sin\alpha\sin\beta</code> |

</details>

<details>
<summary>Calculus (13)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Definition of derivative | <code>f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}</code> |
| Power rule | <code>\frac{d}{dx} x^{n} = n x^{n-1}</code> |
| Product rule | <code>(fg)' = f'g + fg'</code> |
| Quotient rule | <code>\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^{2}}</code> |
| Chain rule | <code>\frac{d}{dx} f(g(x)) = f'(g(x)) \cdot g'(x)</code> |
| Fundamental theorem of calculus | <code>\int_{a}^{b} f(x)\,dx = F(b) - F(a)</code> |
| Integration by parts | <code>\int u\,dv = uv - \int v\,du</code> |
| Taylor series | <code>f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!} (x - a)^{n}</code> |
| Exponential series | <code>e^{x} = \sum_{n=0}^{\infty} \frac{x^{n}}{n!}</code> |
| Gaussian integral | <code>\int_{-\infty}^{\infty} e^{-x^{2}}\,dx = \sqrt{\pi}</code> |
| Limit definition of e | <code>e = \lim_{n \to \infty} \left(1 + \frac{1}{n}\right)^{n}</code> |
| L'Hôpital's rule | <code>\lim_{x \to c} \frac{f(x)}{g(x)} = \lim_{x \to c} \frac{f'(x)}{g'(x)}</code> |
| Leibniz integral rule | <code>\frac{d}{dx} \int_{a(x)}^{b(x)} f(x, t)\,dt = f(x, b(x))b'(x) - f(x, a(x))a'(x) + \int_{a(x)}^{b(x)} \frac{\partial f}{\partial x}\,dt</code> |

</details>

<details>
<summary>Vector Calculus (6)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Gradient vector | <code>\nabla f = \left( \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z} \right)</code> |
| Divergence | <code>\nabla \cdot \mathbf{F} = \frac{\partial F_{x}}{\partial x} + \frac{\partial F_{y}}{\partial y} + \frac{\partial F_{z}}{\partial z}</code> |
| Curl of a vector field | <code>\nabla \times \mathbf{F} = \begin{vmatrix} \mathbf{i} &amp; \mathbf{j} &amp; \mathbf{k} \\ \frac{\partial}{\partial x} &amp; \frac{\partial}{\partial y} &amp; \frac{\partial}{\partial z} \\ F_{x} &amp; F_{y} &amp; F_{z} \end{vmatrix}</code> |
| Laplacian operator | <code>\nabla^{2} f = \frac{\partial^{2} f}{\partial x^{2}} + \frac{\partial^{2} f}{\partial y^{2}} + \frac{\partial^{2} f}{\partial z^{2}}</code> |
| Stokes' theorem | <code>\iint_{\Sigma} (\nabla \times \mathbf{F}) \cdot d\mathbf{\Sigma} = \oint_{\partial\Sigma} \mathbf{F} \cdot d\mathbf{r}</code> |
| Divergence theorem | <code>\iiint_{V} (\nabla \cdot \mathbf{F})\,dV = \oiint_{\partial V} \mathbf{F} \cdot d\mathbf{S}</code> |

</details>

<details>
<summary>Linear Algebra (7)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Dot product | <code>\mathbf{a} \cdot \mathbf{b} = \sum_{i=1}^{n} a_{i} b_{i} = \&#124;\mathbf{a}\&#124;\&#124;\mathbf{b}\&#124;\cos\theta</code> |
| 2x2 Determinant | <code>\det \begin{pmatrix} a &amp; b \\ c &amp; d \end{pmatrix} = ad - bc</code> |
| 2x2 Matrix inverse | <code>\begin{pmatrix} a &amp; b \\ c &amp; d \end{pmatrix}^{-1} = \frac{1}{ad - bc} \begin{pmatrix} d &amp; -b \\ -c &amp; a \end{pmatrix}</code> |
| Eigenvalue equation | <code>A\mathbf{v} = \lambda \mathbf{v}</code> |
| Cauchy-Schwarz inequality | <code>&#124;\langle \mathbf{u}, \mathbf{v} \rangle&#124;^{2} \le \langle \mathbf{u}, \mathbf{u} \rangle \langle \mathbf{v}, \mathbf{v} \rangle</code> |
| Singular value decomposition | <code>A = U \Sigma V^{T}</code> |
| Normal equation (least squares) | <code>\hat{\beta} = (X^{T}X)^{-1} X^{T}\mathbf{y}</code> |

</details>

<details>
<summary>Probability (5)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Bayes' theorem | <code>P(A \mid B) = \frac{P(B \mid A) P(A)}{P(B)}</code> |
| Expected value | <code>\mathbb{E}[X] = \sum_{i} x_{i} P(X = x_{i})</code> |
| Normal distribution PDF | <code>f(x) = \frac{1}{\sigma\sqrt{2\pi}} \exp\left(-\frac{(x - \mu)^{2}}{2\sigma^{2}}\right)</code> |
| Binomial distribution | <code>P(X = k) = \binom{n}{k} p^{k} (1 - p)^{n - k}</code> |
| Poisson distribution | <code>P(X = k) = \frac{\lambda^{k} e^{-\lambda}}{k!}</code> |

</details>

<details>
<summary>Physics (5)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Newton's second law | <code>\mathbf{F} = m\mathbf{a} = \frac{d\mathbf{p}}{dt}</code> |
| Kinetic energy | <code>E_{k} = \frac{1}{2} m v^{2}</code> |
| Newton's law of gravitation | <code>F = G \frac{m_{1} m_{2}}{r^{2}}</code> |
| Constant acceleration kinematics | <code>x(t) = x_{0} + v_{0}t + \frac{1}{2}at^{2}</code> |
| Simple harmonic oscillator | <code>\omega = \sqrt{\frac{k}{m}}, \quad T = 2\pi\sqrt{\frac{m}{k}}</code> |

</details>

<details>
<summary>Electromagnetism (5)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Coulomb's law | <code>F = \frac{1}{4\pi\varepsilon_{0}} \frac{&#124;q_{1} q_{2}&#124;}{r^{2}}</code> |
| Ohm's law | <code>V = I R</code> |
| Lorentz force | <code>\mathbf{F} = q(\mathbf{E} + \mathbf{v} \times \mathbf{B})</code> |
| Faraday's law of induction | <code>\nabla \times \mathbf{E} = -\frac{\partial \mathbf{B}}{\partial t}</code> |
| Ampère-Maxwell law | <code>\nabla \times \mathbf{B} = \mu_{0} \mathbf{J} + \mu_{0}\varepsilon_{0} \frac{\partial \mathbf{E}}{\partial t}</code> |

</details>

<details>
<summary>Thermodynamics (3)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Ideal gas law | <code>P V = n R T</code> |
| Boltzmann entropy | <code>S = k_{B} \ln \Omega</code> |
| First law of thermodynamics | <code>\Delta U = Q - W</code> |

</details>

<details>
<summary>Relativity (3)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Mass-energy equivalence | <code>E = m c^{2}</code> |
| Lorentz factor | <code>\gamma = \frac{1}{\sqrt{1 - \frac{v^{2}}{c^{2}}}}</code> |
| Relativistic energy-momentum | <code>E^{2} = (pc)^{2} + (mc^{2})^{2}</code> |

</details>

<details>
<summary>Quantum (3)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Time-dependent Schrödinger equation | <code>i\hbar \frac{\partial}{\partial t} \Psi(\mathbf{r}, t) = \hat{H}\Psi(\mathbf{r}, t)</code> |
| Heisenberg uncertainty principle | <code>\sigma_{x} \sigma_{p} \ge \frac{\hbar}{2}</code> |
| Photon energy | <code>E = h \nu = \frac{hc}{\lambda}</code> |

</details>

<details>
<summary>Optics (1)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Snell's law | <code>n_{1} \sin\theta_{1} = n_{2} \sin\theta_{2}</code> |

</details>

<details>
<summary>Chemistry (5)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| pH definition | <code>\mathrm{pH} = -\log_{10}[\mathrm{H}^{+}]</code> |
| Henderson-Hasselbalch equation | <code>\mathrm{pH} = \mathrm{p}K_{a} + \log_{10}\left(\frac{[\mathrm{A}^{-}]}{[\mathrm{HA}]}\right)</code> |
| Arrhenius equation | <code>k = A e^{-\frac{E_{a}}{RT}}</code> |
| Gibbs free energy | <code>\Delta G = \Delta H - T\Delta S</code> |
| Nernst equation | <code>E = E^{\circ} - \frac{RT}{nF} \ln Q</code> |

</details>

<details>
<summary>Information Theory (2)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Shannon entropy | <code>H(X) = -\sum_{i} p(x_{i}) \log_{2} p(x_{i})</code> |
| KL divergence | <code>D_{\mathrm{KL}}(P \parallel Q) = \sum_{x} P(x) \ln\left(\frac{P(x)}{Q(x)}\right)</code> |

</details>

<details>
<summary>Machine Learning (5)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Logistic sigmoid | <code>\sigma(x) = \frac{1}{1 + e^{-x}}</code> |
| Softmax function | <code>\operatorname{softmax}(z_{i}) = \frac{e^{z_{i}}}{\sum_{j} e^{z_{j}}}</code> |
| Scaled dot-product attention | <code>\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\left(\frac{QK^{T}}{\sqrt{d_{k}}}\right)V</code> |
| Cosine similarity | <code>\operatorname{sim}(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\&#124;\mathbf{u}\&#124; \&#124;\mathbf{v}\&#124;}</code> |
| Cross-entropy loss | <code>\mathcal{L} = -\sum_{c} y_{c} \log(\hat{y}_{c})</code> |

</details>

<details>
<summary>Signal Processing (2)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| Fourier transform | <code>\hat{f}(\xi) = \int_{-\infty}^{\infty} f(t) e^{-2\pi i \xi t}\,dt</code> |
| Discrete Fourier transform | <code>X_{k} = \sum_{n=0}^{N-1} x_{n} e^{-i 2\pi k n / N}</code> |

</details>

<details>
<summary>Templates (4)</summary>

| Search by formula name | LaTeX |
| --- | --- |
| 2x2 Matrix template | <code>\begin{pmatrix} a &amp; b \\ c &amp; d \end{pmatrix}</code> |
| 3x3 Matrix template | <code>\begin{pmatrix} a_{11} &amp; a_{12} &amp; a_{13} \\ a_{21} &amp; a_{22} &amp; a_{23} \\ a_{31} &amp; a_{32} &amp; a_{33} \end{pmatrix}</code> |
| Piecewise function (cases) | <code>f(x) = \begin{cases} x^{2}, &amp; x \ge 0 \\ -x, &amp; x &lt; 0 \end{cases}</code> |
| Aligned multi-line equations | <code>\begin{aligned} a &amp;= b + c \\ &amp;= d + e \end{aligned}</code> |

</details>

## Commands and settings

### Command palette

| Command (prefixed with `MathPad:`) | What it opens or changes |
| --- | --- |
| Add full-line math | Insert or edit a display equation (`$$…$$`) from the expanded editor. |
| Add inline math | Insert or edit inline math (`$…$`) from the expanded editor. |
| Convert line or selection to equation | Convert the active line or selected text to LaTeX math. |
| Convert paragraph to equation | Convert the paragraph to math, with multiple lines aligned on `=`. |
| Type formula from text | Open the type/draw pad with the text input focused. |
| Draw formula | Open the local drawing and recognition pad. |
| Find a formula | Search and insert from the offline formula library. |
| Show raw LaTeX in notes, or editors again | Toggle raw LaTeX versus visual math widgets. |
| Open the guide | Open the feature walkthrough. |
| Help: how to type math | Open the searchable offline keyboard and typing reference. |

### Settings

| Section | All user controls |
| --- | --- |
| Help and guide | Open the **Guide** or **Offline help**. |
| Slash command | **Type /equation**, on by default. |
| Drawing pad | **Auto-recognize after lifting pen** and **Show guideline lines** default to on. **Stroke width**: 2–6 px, default 3. |
| Inline editor | **Enable inline editor mode**, **Enable inline math widgets**, **Enable block math widgets**, **Hide rendered inline math**, **Hide rendered block math**, **Update inline widgets immediately**, and **Arrow key navigation between editor and widgets** default to on. **Edit only the formula at the cursor** defaults to off. |
| Shorthands | **Quick Latex shorthands** (preset off by default), **Your shorthands** (empty by default), **Import from Quick Latex**, and **Shorthands in typed LaTeX** (Automatic, On, or Off). |

## Installation

### Via BRAT (recommended)

1. Install and enable **BRAT** from Obsidian’s Community Plugins browser.
2. Open **Settings → BRAT → Add Beta plugin**.
3. Paste `https://github.com/tanishdt/obsidian-mathpad` and click **Add Plugin**.
4. Enable **MathPad** in **Settings → Community plugins**. If you already installed MathPad with BRAT, update it from BRAT to get the latest formula library.

### From release assets

Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/tanishdt/obsidian-mathpad/releases/latest), copy them into `<your-vault>/.obsidian/plugins/mathpad/`, then reload Obsidian and enable MathPad.

### From source

```bash
git clone https://github.com/tanishdt/obsidian-mathpad.git
cd obsidian-mathpad
npm install
npm test
npm run lint
npm run build
```

## More resources

- [Write equations from plain text](https://tools.tanish.digital/blog/obsidian/obsidian-mathpad/write-equations-from-plain-text/).
- Formula references: [NIST Engineering Statistics Handbook](https://www.itl.nist.gov/div898/handbook/eda/eda_d.htm), Penn State [Probability Theory](https://online.stat.psu.edu/stat414/) and [Mathematical Statistics](https://online.stat.psu.edu/stat415/).
- Built with [MathLive](https://github.com/arnog/mathlive) and the [Obsidian Plugin API](https://github.com/obsidianmd/obsidian-api).

[MIT](LICENSE) © 2026 [Tanish Vijay](https://tanish.digital/)

## Reuse and attribution

This plugin was created by [Tanish Vijay](https://tanish.digital/). Under the [MIT License](LICENSE), you must retain the original copyright and license notices in all copies or substantial portions of the software. If you publish a fork or build on this plugin, a credit in your README such as “Based on work by Tanish Vijay” is appreciated.
