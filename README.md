# MathPad for Obsidian

**Type plain text and get a formula, draw it by hand, or search an offline library, with a visual WYSIWYG math editor for Obsidian — 100% local, free forever, no account needed.**

MathPad lets you type plain text such as `change in y / change in x` and get a proper formula, sketch equations with a lightweight client-side drawing pad, and search an offline formula library. It also turns `$...$` inline math and `$$...$$` display blocks in Obsidian's Live Preview into live visual math editors powered by [MathLive](https://github.com/arnog/mathlive), plus shortcut search. Your Markdown notes always remain plain, portable LaTeX.

---

## Philosophy

- **100% Local & Private:** Zero external servers, zero telemetry, zero network requests.
- **Free Forever:** No accounts, no API keys, no trials, no credit limits.
- **Lightweight:** Pure TypeScript stroke recognition and 2D spatial parsing — no heavy ML runtimes or multi-megabyte neural models.

---

## Features

- **Text to Formula:** The pad opens with a Type it box that converts plain text as you type: `change in y / change in x` becomes a fraction of `\Delta y` over `\Delta x`, `(a+b)/(c+d)` becomes a proper fraction, `x^2`, `x_(i+1)`, `sqrt(x+1)`, `sum_(i=1)^n i`, Greek names (`alpha`, `theta`), `<=`, `>=`, `!=`, `+-` and `->` all work, and nested brackets are kept. Use brackets to be explicit, since `2x/3y` means `\frac{2x}{3y}`; put words in quotes to keep them as text. Everything runs locally.
- **Draw Formula on Laptop:** Sketch equations with your mouse, trackpad, or stylus directly inside Obsidian. Local stroke grouping and 2D layout parsing convert strokes into LaTeX (`\frac`, `\sqrt`, `\sum`, `\int`, superscripts, subscripts, Greek letters, operators) in milliseconds, with clickable symbol-alternative chips and live MathLive editing.
- **Offline Formula Library:** Search 100+ built-in formulas across Algebra, Geometry, Trigonometry, Calculus, Vector Calculus, Linear Algebra, Probability & Statistics, Physics, Chemistry, Information Theory, and Machine Learning — completely offline.
- **In-Place Visual Math Editing:** Edit inline `$...$` and block `$$...$$` formulas visually in Live Preview with fractions, roots, matrices, Greek letters, and automatic MathJax compatibility. Inline formulas match paragraph height; block formulas expand cleanly.
- **Cross Out Terms:** Select a term (or put the cursor right after it) and click the strikethrough button or press `Ctrl/Cmd + Shift + X` to cancel it on both sides of an equation: `c + s = I + c` becomes `\cancel{c} + s = I + \cancel{c}`. Shift-click or `Ctrl/Cmd + Alt + X` crosses out only the selected term, and repeating it restores the term. Works in the Live Preview widget and the expanded editor, and the note keeps plain `\cancel{}` LaTeX.
- **Equation Alignment:** Move any block equation left, center (default) or right from the alignment button. The choice is stored as a `% mathpad-align: left` comment inside the `$$` block, so your notes stay portable LaTeX, and it applies in Reading view too.
- **Focused Editor Window & Virtual Keyboard:** Open a dedicated modal (`Add inline math`, `Add full-line math`, or click Expand next to any formula) with an on-screen symbol keyboard and `Ctrl/Cmd + Enter` insertion.
- **Quick Latex Shorthands:** Enable Quick Latex-style shorthands (`al` + Space → `\alpha`, `sq` + Space → `\sqrt{}`), define custom `key:::snippet;` rules, or import existing Quick Latex shorthands from your vault.
- **Offline Help & Shortcut Search:** Search keyboard shortcuts, matrix commands, and typing tips offline with BM25 + synonym matching.
- **Raw LaTeX Toggle:** Quickly switch between visual editors and raw Markdown LaTeX from the note `⋮` menu or command palette.

---

## Statistics formulas inside equations

Open a MathPad equation with `/equation`. Inside the visual equation, type a backslash and the formula name, then press **Enter** or select the suggestion. For example, `\covariance` expands to the sample covariance formula. The inserted equation is editable, and your note saves ordinary LaTeX.

| Try typing | Inserts |
|---|---|
| `\mean`, `\weightedmean`, `\geometricmean`, `\median`, `\mode` | Averages and measures of center |
| `\variance`, `\populationvariance`, `\stdev`, `\iqr` | Spread and standard deviation |
| `\covariance`, `\populationcovariance`, `\correlation`, `\spearman` | Sample or population covariance and correlation |
| `\semivariance`, `\targetsemivariance`, `\downsidedeviation`, `\sampletargetdownsidedeviation` | Downside formulas, with explicit (n) or (n-1) denominators |
| `\zscore`, `\standarderror`, `\bayesrule`, `\regressionslope`, `\rsquared` | Standardization, inference, probability, and regression |

The **Statistics formulas** list appears when you type the backslash. Type a name such as `mean`, `standard deviation`, or `semi-variance`, then press Enter or tap the result. Ordinary commands such as `\alpha` and `\frac` still use the usual LaTeX suggestions.

Use **Find a formula** to browse the same templates and read how the sample, population, and downside conventions differ.

## /equation

Type your math in plain text, add `/equation` and press Enter. The line becomes a `$$` block and you keep typing on the keyboard, with no window to open.

`change in y / change in x /equation` becomes:

```latex
$$
\frac{\Delta y}{\Delta x}
$$
```

- `/equation` on an empty line starts a blank equation.
- `/equation block` converts the whole paragraph, with several lines aligned on `=`.
- Click the ↗ arrow beside the command to open the popup editor straight away. An existing formula can be opened with its Expand button.
- The text on the line is read as math, so keep ordinary sentences on another line. Undo with `Ctrl/Cmd + Z`.
- In a table you get inline `$ $` math.
- The `/equation` menu opens once you have typed `/eq`, so other `/` menus are left alone until then. If another menu takes over, use the **Convert line or selection to equation** command.

---

## Commands

- **MathPad: Convert line or selection to equation**
- **MathPad: Convert paragraph to equation**

- **MathPad: Add full-line math** (`$$...$$`)
- **MathPad: Add inline math** (`$...$`)
- **MathPad: Type formula from text** (opens the pad with the Type it box focused)
- **MathPad: Draw formula** (opens local handwriting-to-LaTeX pad)
- **MathPad: Find a formula** (opens offline formula library)
- **MathPad: Show raw LaTeX in notes, or editors again**
- **MathPad: Open the guide**
- **MathPad: Help: how to type math**

---

## Installation

### Via BRAT (Recommended)
1. Install the **BRAT** plugin from Obsidian's Community Plugins browser and enable it.
2. Open **Settings → BRAT** and click **Add Beta plugin**.
3. Enter `https://github.com/tanishdt/obsidian-mathpad` (or `tanishdt/obsidian-mathpad`) and click **Add Plugin**.
4. Enable **MathPad** in **Settings → Community plugins**.

### From Release Assets
1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/tanishdt/obsidian-mathpad/releases/latest).
2. Copy them into `<your-vault>/.obsidian/plugins/mathpad/`.
3. Reload Obsidian and enable **MathPad** in **Settings → Community plugins**.

### Building From Source
```bash
git clone https://github.com/tanishdt/obsidian-mathpad.git
cd obsidian-mathpad
npm install
npm test
npm run lint
npm run build
```

---

## Acknowledgements

- [MathLive](https://github.com/arnog/mathlive) (MIT) — visual math input component and bundled KaTeX fonts.
- [Obsidian Plugin API](https://github.com/obsidianmd/obsidian-api) (MIT).

## License

[MIT](LICENSE) © 2026 Tanish

## Author

Tanish, [tanish.digital](https://tanish.digital)

## Usage guide

[Write equations from plain text](https://tools.tanish.digital/blog/obsidian/obsidian-mathpad/write-equations-from-plain-text/). Walks through creating and editing equations inside a note.
