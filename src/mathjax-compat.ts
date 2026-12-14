import { STATISTICS_COMMANDS } from "./statistics-formulas";

export const INFINITY_LATEX = "\\infty";

/** Match the typed name, without taking over the native infimum operator. */
export function matchesInfinityCommand(command: string): boolean {
	return command.length >= 4 && "infinity".startsWith(command.toLowerCase());
}

// Translates MathLive-specific LaTeX tokens into standard LaTeX supported by Obsidian's MathJax.
const MATHJAX_REPLACEMENTS: Record<string, string> = {
	infinity: INFINITY_LATEX,
	differentialD: "\\mathrm{d}",
	capitalDifferentialD: "\\mathrm{D}",
	exponentialE: "\\mathrm{e}",
	imaginaryI: "\\mathrm{i}",
	imaginaryJ: "\\mathrm{j}",

	rarr: "\\rightarrow",
	larr: "\\leftarrow",
	lArr: "\\Leftarrow",
	lrArr: "\\Leftrightarrow",
	biconditional: "\\leftrightarrow",

	N: "\\mathbb{N}",
	Z: "\\mathbb{Z}",
	Q: "\\mathbb{Q}",
	R: "\\mathbb{R}",
	C: "\\mathbb{C}",

	arcsec: "\\operatorname{arcsec}",
	arccsc: "\\operatorname{arccsc}",
	arcsech: "\\operatorname{arcsech}",
	arccsch: "\\operatorname{arccsch}",
	arsinh: "\\operatorname{arsinh}",
	arcosh: "\\operatorname{arcosh}",
	artanh: "\\operatorname{artanh}",
	cosec: "\\operatorname{cosec}",
	cotg: "\\operatorname{cotg}",
	ctg: "\\operatorname{ctg}",
	tg: "\\operatorname{tg}",
	cth: "\\operatorname{cth}",
	sh: "\\operatorname{sh}",
	ch: "\\operatorname{ch}",
	lb: "\\operatorname{lb}",

	dag: "\\dagger",
	ddag: "\\ddagger",
	divides: "\\mid",
	mvert: "\\mid",
	mVert: "\\parallel",
	nsubset: "\\not\\subset",
	nsupset: "\\not\\supset",
	colonequals: "\\mathrel{:=}",
	vcentcolon: "\\mathrel{:}",
	doubleprime: "\\prime\\prime",
	mathellipsis: "\\ldots",
	llbracket: "[\\![",
	rrbracket: "]\\!]",
	Kappa: "\\mathrm{K}",
	i: "\\imath",
	j: "\\jmath",
	euro: "\\text{€}",
	pounds: "\\text{£}",
	AE: "\\text{Æ}",
	ae: "\\text{æ}",
	OE: "\\text{Œ}",
	oe: "\\text{œ}",
	O: "\\text{Ø}",
	ss: "\\text{ß}",
	slash: "/",
	widecheck: "\\check",
	bm: "\\boldsymbol",
	emph: "\\textit",
	mleft: "\\left",
	mright: "\\right",
	enskip: "\\enspace",
	displaylimits: "\\limits",
};

const COMMAND_TOKEN = /\\placeholder(?:\{\})?|\\([a-zA-Z]+)(\[[^\]]*\])?|\\[^a-zA-Z]/g;
const SINGLE_COMMAND = /^\\[a-zA-Z]+$/;

/**
 * Normalizes MathLive output into MathJax-compatible LaTeX while stripping empty placeholders.
 */
export function toMathJaxLatex(latex: string): string {
	return latex.replace(
		COMMAND_TOKEN,
		(match: string, name: string | undefined, option: string | undefined, offset: number) => {
			if (match.startsWith("\\placeholder")) {
				return "";
			}
			if (name === undefined) {
				return match;
			}
			const formula = STATISTICS_COMMANDS.get(name);
			if (formula === undefined && !Object.prototype.hasOwnProperty.call(MATHJAX_REPLACEMENTS, name)) {
				return match;
			}

			let replacement = formula ?? MATHJAX_REPLACEMENTS[name];
			if (!SINGLE_COMMAND.test(replacement) && /[_^]\s*$/.test(latex.slice(0, offset))) {
				replacement = `{${replacement}}`;
			}
			return replacement + (option ?? "");
		}
	);
}
