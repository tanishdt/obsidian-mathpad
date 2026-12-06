/**
 * Helpers for crossing out terms with \cancel, including cancelling the same
 * term on both sides of an equation (c + s = I + c  ->  \cancel{c} + s = I + \cancel{c}).
 */

interface Term {
	row: number;
	side: number;
	sign: "+" | "-";
	start: number;
	end: number;
}

const CANCEL_WRAPPER = /^\\(?:cancel|bcancel|xcancel)\{/;
const RELATIONS = ["leq", "geq", "neq", "approx", "equiv", "le", "ge", "ne"];
const SUPPORTED_ENV = /^(\s*\\begin\{(?:aligned|align\*?|gathered|gather\*?|split)\}(?:\[[^\]]*\])?)([\s\S]*?)(\\end\{(?:aligned|align\*?|gathered|gather\*?|split)\}\s*)$/;

/** Returns the inside of a whole-string \cancel{...}, or null when the text is not one. */
export function unwrapCancel(text: string): string | null {
	const trimmed = text.trim();
	const open = CANCEL_WRAPPER.exec(trimmed);
	if (!open || !trimmed.endsWith("}")) {
		return null;
	}
	let depth = 0;
	for (let i = open[0].length - 1; i < trimmed.length; i += 1) {
		const ch = trimmed[i];
		if (ch === "\\") {
			i += 1;
		} else if (ch === "{") {
			depth += 1;
		} else if (ch === "}") {
			depth -= 1;
			if (depth === 0 && i !== trimmed.length - 1) {
				return null;
			}
		}
	}
	return depth === 0 ? trimmed.slice(open[0].length, -1) : null;
}

/** Wraps text in \cancel{...}, or removes the wrapper when it is already crossed out. */
export function toggleCancelText(text: string): string {
	const inner = unwrapCancel(text);
	return inner ?? `\\cancel{${text.trim()}}`;
}

function keyOf(text: string): string {
	return (unwrapCancel(text) ?? text).replace(/\s+/g, "");
}

function commandAt(text: string, index: number): string {
	return /^[A-Za-z]+/.exec(text.slice(index + 1))?.[0] ?? "";
}

/** Splits LaTeX into additive terms at the top level, tracking rows (\\) and sides (relations). */
function scanTerms(text: string, offset: number): Term[] {
	const terms: Term[] = [];
	let depth = 0;
	let row = 0;
	let side = 0;
	let sign: "+" | "-" = "+";
	let start = 0;

	const finish = (end: number) => {
		let s = start;
		let e = end;
		while (s < e && /\s/.test(text[s])) {
			s += 1;
		}
		while (e > s && /\s/.test(text[e - 1])) {
			e -= 1;
		}
		if (e > s) {
			terms.push({ row, side, sign, start: s + offset, end: e + offset });
		}
	};

	for (let i = 0; i < text.length; i += 1) {
		const ch = text[i];
		if (ch === "\\") {
			const name = commandAt(text, i);
			if (name === "") {
				if (text[i + 1] === "\\" && depth === 0) {
					finish(i);
					row += 1;
					side = 0;
					sign = "+";
					start = i + 2;
				}
				i += 1;
				continue;
			}
			if (name === "begin" || name === "left") {
				depth += 1;
			} else if (name === "end" || name === "right") {
				depth -= 1;
			} else if (depth === 0 && RELATIONS.includes(name)) {
				finish(i);
				side += 1;
				sign = "+";
				start = i + 1 + name.length;
			}
			i += name.length;
			continue;
		}
		if (ch === "{" || ch === "(" || ch === "[") {
			depth += 1;
		} else if (ch === "}" || ch === ")" || ch === "]") {
			depth -= 1;
		} else if (depth === 0 && (ch === "=" || ch === "<" || ch === ">")) {
			finish(i);
			side += 1;
			sign = "+";
			start = i + 1;
		} else if (depth === 0 && (ch === "+" || ch === "-")) {
			finish(i);
			sign = ch;
			start = i + 1;
		} else if (depth === 0 && ch === "&") {
			finish(i);
			sign = "+";
			start = i + 1;
		}
	}
	finish(text.length);
	return terms;
}

export interface CancelResult {
	latex: string;
	/** How many sides of the equation the cancelled term was found on. */
	sides: number;
	/** True when the crossed-out terms were restored instead. */
	removed: boolean;
}

/**
 * Crosses out the selected term on every side of the equation where the same term appears
 * with the same sign. Crossing out again on an already crossed-out pair restores it.
 * Returns null when the selection is not a whole term of the formula.
 */
export function cancelAcrossEquation(latex: string, selection: string): CancelResult | null {
	const selectedCrossed = unwrapCancel(selection) !== null;
	const wanted = keyOf(selection.replace(/^\s*[+-]\s*/, ""));
	if (!wanted) {
		return null;
	}
	const env = SUPPORTED_ENV.exec(latex);
	const terms = env ? scanTerms(env[2], env[1].length) : scanTerms(latex, 0);
	const matches = terms.filter((term) => keyOf(latex.slice(term.start, term.end)) === wanted);
	if (matches.length === 0) {
		return null;
	}

	let best: Term[] = [];
	for (const row of new Set(matches.map((term) => term.row))) {
		for (const sign of ["+", "-"] as const) {
			const group = matches.filter((term) => term.row === row && term.sign === sign);
			const perSide = new Map<number, Term[]>();
			for (const term of group) {
				perSide.set(term.side, [...(perSide.get(term.side) ?? []), term]);
			}
			if (perSide.size > new Set(best.map((term) => term.side)).size) {
				best = [...perSide.values()].map(
					(list) =>
						list.find((term) => (unwrapCancel(latex.slice(term.start, term.end)) !== null) === selectedCrossed) ??
						list[0]
				);
			}
		}
	}
	if (best.length === 0) {
		return null;
	}

	const allCrossed =
		selectedCrossed || best.every((term) => unwrapCancel(latex.slice(term.start, term.end)) !== null);
	let out = latex;
	for (const term of [...best].sort((a, b) => b.start - a.start)) {
		const text = latex.slice(term.start, term.end);
		const replacement = allCrossed ? (unwrapCancel(text) ?? text) : unwrapCancel(text) === null ? `\\cancel{${text}}` : text;
		out = out.slice(0, term.start) + replacement + out.slice(term.end);
	}
	return { latex: out, sides: best.length, removed: allCrossed };
}
