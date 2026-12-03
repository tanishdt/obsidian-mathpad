/**
 * Plain-text to LaTeX converter used by the "type it" box in the draw pad.
 *
 * It understands everyday typing such as `change in y / change in x`,
 * `(a+b)/(c+d)`, `x^2 + 3x`, `sqrt(x+1)` or `sum_(i=1)^n i`, and follows the
 * bracket hierarchy. Input that already contains a backslash is treated as
 * LaTeX and returned unchanged.
 */

type Token = (
	| { kind: "num"; value: string }
	| { kind: "word"; value: string }
	| { kind: "str"; value: string }
	| { kind: "op"; value: string }
) & { spaceBefore?: boolean };

const GREEK_LOWER = [
	"alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "iota", "kappa",
	"lambda", "mu", "nu", "xi", "pi", "rho", "sigma", "tau", "upsilon", "phi", "chi", "psi", "omega",
];
const GREEK_UPPER = ["Gamma", "Delta", "Theta", "Lambda", "Xi", "Pi", "Sigma", "Upsilon", "Phi", "Psi", "Omega"];

const FUNCTIONS = [
	"sin", "cos", "tan", "sec", "csc", "cot", "sinh", "cosh", "tanh",
	"arcsin", "arccos", "arctan", "log", "ln", "exp", "max", "min", "det", "gcd",
];

const SYMBOL_WORDS: Record<string, string> = {
	infinity: "\\infty",
	inf: "\\infty",
	oo: "\\infty",
	sum: "\\sum",
	prod: "\\prod",
	integral: "\\int",
	int: "\\int",
	lim: "\\lim",
	limit: "\\lim",
	partial: "\\partial",
	nabla: "\\nabla",
	hbar: "\\hbar",
	times: "\\times",
	cdot: "\\cdot",
	approx: "\\approx",
	therefore: "\\therefore",
};

/** Multi-word phrases, matched case-insensitively before single words. */
const PHRASES: Array<[string[], Token]> = [
	[["change", "in"], { kind: "word", value: "Delta" }],
	[["difference", "in"], { kind: "word", value: "Delta" }],
	[["divided", "by"], { kind: "op", value: "/" }],
	[["to", "the", "power", "of"], { kind: "op", value: "^" }],
	[["plus", "or", "minus"], { kind: "op", value: "+-" }],
	[["less", "than", "or", "equal", "to"], { kind: "op", value: "<=" }],
	[["greater", "than", "or", "equal", "to"], { kind: "op", value: ">=" }],
	[["not", "equal", "to"], { kind: "op", value: "!=" }],
	[["approximately", "equal", "to"], { kind: "op", value: "~=" }],
];

const OPERATOR_WORDS: Record<string, Token[]> = {
	over: [{ kind: "op", value: "/" }],
	plus: [{ kind: "op", value: "+" }],
	minus: [{ kind: "op", value: "-" }],
	equals: [{ kind: "op", value: "=" }],
	squared: [{ kind: "op", value: "^" }, { kind: "num", value: "2" }],
	cubed: [{ kind: "op", value: "^" }, { kind: "num", value: "3" }],
};

const MULTI_CHAR_OPS: Array<[string, string]> = [
	["<->", "\\leftrightarrow "],
	["<=>", "\\Leftrightarrow "],
	["...", "\\ldots "],
	["=>", "\\Rightarrow "],
	["->", "\\to "],
	["<-", "\\leftarrow "],
	["<=", "\\le "],
	[">=", "\\ge "],
	["!=", "\\ne "],
	["+-", "\\pm "],
	["~=", "\\approx "],
];

const OPEN_TO_CLOSE: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
const CLOSERS = new Set([")", "]", "}"]);
const BINARY_TEX: Record<string, string> = {
	"+": "+",
	"-": "-",
	"*": "\\cdot ",
	"=": "=",
	"<": "<",
	">": ">",
	",": ",",
	";": ";",
	":": ":",
	"|": "|",
};
const MULTI_OP_TEX = new Map(MULTI_CHAR_OPS);
const BIG_COMMAND = /\\(?:frac|sum|prod|int|sqrt)/;

function tokenize(input: string): Token[] {
	const tokens: Token[] = [];
	let i = 0;
	while (i < input.length) {
		if (/\s/.test(input[i])) {
			i++;
			continue;
		}
		const before = tokens.length;
		const spaced = i > 0;
		const spaceBefore = spaced && /\s/.test(input[i - 1]);
		i = readToken(tokens, input, i);
		if (tokens.length > before && spaceBefore) {
			tokens[before] = { ...tokens[before], spaceBefore: true };
		}
	}
	return tokens;
}

/** Reads one token (or phrase) at `i`, pushes it and returns the next index. */
function readToken(tokens: Token[], input: string, i: number): number {
	const ch = input[i];
	if (ch === '"') {
		const end = input.indexOf('"', i + 1);
		const stop = end < 0 ? input.length : end;
		tokens.push({ kind: "str", value: input.slice(i + 1, stop) });
		return stop + 1;
	}
	const rest = input.slice(i);
	const num = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(rest);
	if (num) {
		tokens.push({ kind: "num", value: num[0] });
		return i + num[0].length;
	}
	const word = /^[A-Za-z]+/.exec(rest);
	if (word) {
		return pushWord(tokens, input, i, word[0]);
	}
	const multi = MULTI_CHAR_OPS.find(([op]) => input.startsWith(op, i));
	if (multi) {
		tokens.push({ kind: "op", value: multi[0] });
		return i + multi[0].length;
	}
	tokens.push({ kind: "op", value: ch });
	return i + 1;
}

/** Pushes a word (or a phrase starting at it) and returns the next index. */
function pushWord(tokens: Token[], input: string, start: number, firstWord: string): number {
	for (const [phrase, replacement] of PHRASES) {
		if (phrase[0] !== firstWord.toLowerCase()) {
			continue;
		}
		let at = start;
		let matched = true;
		for (const part of phrase) {
			const rest = input.slice(at);
			const lead = /^\s*/.exec(rest)?.[0].length ?? 0;
			const next = /^[A-Za-z]+/.exec(rest.slice(lead));
			if (!next || next[0].toLowerCase() !== part) {
				matched = false;
				break;
			}
			at += lead + next[0].length;
		}
		if (matched) {
			tokens.push({ ...replacement });
			return at;
		}
	}
	const operator = OPERATOR_WORDS[firstWord.toLowerCase()];
	if (operator) {
		tokens.push(...operator.map((t) => ({ ...t })));
	} else {
		tokens.push({ kind: "word", value: firstWord });
	}
	return start + firstWord.length;
}

interface Factor {
	tex: string;
	/** Set for a bare ( ... ) group with no scripts, so fractions can drop the brackets. */
	groupInner?: string;
}

function joinTex(parts: string[]): string {
	let out = "";
	for (const part of parts) {
		if (!part) {
			continue;
		}
		if (/\\[A-Za-z]+$/.test(out) && /^[A-Za-z]/.test(part)) {
			out += " ";
		} else if (/\d$/.test(out) && /^\d/.test(part)) {
			out += "\\,";
		}
		out += part;
	}
	return out;
}

function escapeLiteral(ch: string): string {
	switch (ch) {
		case "%":
		case "&":
		case "#":
		case "$":
			return `\\${ch}`;
		case "~":
			return "\\sim ";
		default:
			return ch;
	}
}

const BIG_OPERATOR_WORDS = new Set(["sum", "prod", "integral", "int", "lim", "limit"]);

class Parser {
	private pos = 0;
	private awaitingDifferential = false;

	constructor(private readonly tokens: Token[]) {}

	parse(): string {
		return this.parseExpr(null);
	}

	private peek(): Token | undefined {
		return this.tokens[this.pos];
	}

	private isOp(token: Token | undefined, value?: string): token is Extract<Token, { kind: "op" }> {
		return token?.kind === "op" && (value === undefined || token.value === value);
	}

	private parseExpr(closer: string | null): string {
		const out: string[] = [];
		for (;;) {
			const token = this.peek();
			if (!token) {
				break;
			}
			if (this.isOp(token) && CLOSERS.has(token.value)) {
				if (token.value === closer) {
					break;
				}
				this.pos++;
				out.push(token.value === "}" ? "\\}" : token.value);
				continue;
			}
			if (this.isOp(token)) {
				const symbol = token.value;
				if (symbol in BINARY_TEX) {
					this.pos++;
					out.push(BINARY_TEX[symbol]);
					continue;
				}
				const multi = MULTI_OP_TEX.get(symbol);
				if (multi) {
					this.pos++;
					out.push(multi);
					continue;
				}
				if (symbol === "^" || symbol === "_") {
					this.pos++;
					continue;
				}
				if (symbol === "/") {
					this.pos++;
					out.push("/");
					continue;
				}
			}
			const start = this.pos;
			out.push(this.parseProduct());
			if (this.pos === start) {
				this.pos++;
			}
		}
		return joinTex(out);
	}

	private parseProduct(): string {
		let left = this.parseSequence(false);
		while (this.isOp(this.peek(), "/")) {
			this.pos++;
			const right = this.parseSequence(true, true);
			if (!right.tex) {
				return `${left.tex}/`;
			}
			left = { tex: `\\frac{${left.groupInner ?? left.tex}}{${right.groupInner ?? right.tex}}` };
		}
		return left.tex;
	}

	private parseSequence(allowSign: boolean, stopAfterNumber = false): Factor {
		const parts: string[] = [];
		let single: Factor | undefined;
		let count = 0;
		if (allowSign) {
			const token = this.peek();
			if (this.isOp(token, "-") || this.isOp(token, "+")) {
				this.pos++;
				parts.push(token.value);
				count++;
			}
		}
		for (;;) {
			const token = this.peek();
			if (!token || !this.startsFactor(token)) {
				break;
			}
			const isBigOperator = token.kind === "word" && BIG_OPERATOR_WORDS.has(token.value.toLowerCase());
			if (isBigOperator && count > 0) {
				break;
			}
			const factor = this.parseFactor();
			parts.push(factor.tex);
			single = factor;
			count++;
			if (isBigOperator) {
				break;
			}
			// "1/2 m": a spaced-out term after a bare numeric denominator is a separate factor.
			if (stopAfterNumber && count === 1 && token.kind === "num") {
				const after = this.peek();
				if (after?.spaceBefore) {
					break;
				}
			}
		}
		const tex = joinTex(parts);
		return count === 1 && single?.groupInner !== undefined ? { tex, groupInner: single.groupInner } : { tex };
	}

	private startsFactor(token: Token): boolean {
		if (token.kind !== "op") {
			return true;
		}
		return token.value in OPEN_TO_CLOSE;
	}

	private parseFactor(): Factor {
		const token = this.tokens[this.pos++];
		let base: Factor;
		if (token.kind === "num") {
			base = { tex: token.value };
		} else if (token.kind === "str") {
			base = { tex: `\\text{${token.value.replace(/[{}\\#$%&_^~]/g, "")}}` };
		} else if (token.kind === "word") {
			base = this.parseWord(token.value);
		} else {
			base = this.parseGroup(token.value);
		}
		return this.parsePostfix(base);
	}

	private parseWord(word: string): Factor {
		if (word === "sqrt" || word === "cbrt") {
			const arg = this.parseRadicand();
			return { tex: word === "cbrt" ? `\\sqrt[3]{${arg}}` : `\\sqrt{${arg}}` };
		}
		if (word === "abs") {
			if (this.isOp(this.peek(), "(")) {
				this.pos++;
				const inner = this.parseExpr(")");
				if (this.isOp(this.peek(), ")")) {
					this.pos++;
				}
				return { tex: `\\left|${inner}\\right|` };
			}
			return { tex: "|" };
		}
		if (GREEK_LOWER.includes(word) || GREEK_UPPER.includes(word)) {
			return { tex: `\\${word}` };
		}
		if (FUNCTIONS.includes(word)) {
			return { tex: `\\${word}` };
		}
		const symbol = SYMBOL_WORDS[word.toLowerCase()];
		if (symbol) {
			this.awaitingDifferential = symbol === "\\int";
			return { tex: symbol };
		}
		if (this.awaitingDifferential && /^d[A-Za-z]$/.test(word)) {
			this.awaitingDifferential = false;
			return { tex: `\\,\\mathrm{d}${word[1]}` };
		}
		const prefix = FUNCTIONS.filter((fn) => word.startsWith(fn) && word.length - fn.length <= 2).sort(
			(a, b) => b.length - a.length
		)[0];
		if (prefix) {
			this.tokens.splice(this.pos, 0, { kind: "word", value: word.slice(prefix.length) });
			return { tex: `\\${prefix}` };
		}
		return { tex: word };
	}

	private parseRadicand(): string {
		const token = this.peek();
		if (this.isOp(token) && token.value in OPEN_TO_CLOSE) {
			this.pos++;
			const group = this.parseGroup(token.value);
			return group.groupInner ?? group.tex;
		}
		if (token && this.startsFactor(token)) {
			return this.parseFactor().tex;
		}
		return "";
	}

	private parseGroup(open: string): Factor {
		if (!(open in OPEN_TO_CLOSE)) {
			return { tex: escapeLiteral(open) };
		}
		const close = OPEN_TO_CLOSE[open];
		const inner = this.parseExpr(close);
		if (this.isOp(this.peek(), close)) {
			this.pos++;
		}
		const left = open === "{" ? "\\{" : open;
		const right = close === "}" ? "\\}" : close;
		const big = BIG_COMMAND.test(inner);
		const tex = big ? `\\left${left}${inner}\\right${right}` : `${left}${inner}${right}`;
		return open === "(" ? { tex, groupInner: inner } : { tex };
	}

	private parsePostfix(base: Factor): Factor {
		let tex = base.tex;
		let groupInner = base.groupInner;
		let hasSup = false;
		let hasSub = false;
		for (;;) {
			const token = this.peek();
			if (!this.isOp(token)) {
				break;
			}
			if (token.value === "^" || token.value === "_") {
				const arg = this.parseScriptArgument();
				if (arg === null) {
					this.pos++;
					continue;
				}
				const isSup = token.value === "^";
				if ((isSup && hasSup) || (!isSup && hasSub)) {
					tex = `{${tex}}`;
					hasSup = false;
					hasSub = false;
				}
				tex += `${token.value}{${arg}}`;
				if (isSup) {
					hasSup = true;
				} else {
					hasSub = true;
				}
				groupInner = undefined;
				continue;
			}
			if (token.value === "!" || token.value === "'") {
				this.pos++;
				tex += token.value;
				groupInner = undefined;
				continue;
			}
			break;
		}
		return { tex, groupInner };
	}

	/** Reads what follows ^ or _ (consuming the operator too); null when nothing usable follows. */
	private parseScriptArgument(): string | null {
		const next = this.tokens[this.pos + 1];
		if (!next) {
			return null;
		}
		let sign = "";
		let at = this.pos + 1;
		let target: Token | undefined = next;
		if (this.isOp(next, "-") || this.isOp(next, "+")) {
			sign = next.value;
			at++;
			target = this.tokens[at];
		}
		if (!target) {
			return null;
		}
		if (target.kind === "num") {
			this.pos = at + 1;
			return sign + target.value;
		}
		if (target.kind === "word") {
			this.pos = at + 1;
			const word = target.value;
			if (GREEK_LOWER.includes(word) || GREEK_UPPER.includes(word)) {
				return `${sign}\\${word}`;
			}
			if (SYMBOL_WORDS[word.toLowerCase()]) {
				return sign + SYMBOL_WORDS[word.toLowerCase()];
			}
			if (word.length > 1) {
				this.tokens.splice(this.pos, 0, { kind: "word", value: word.slice(1) });
			}
			return sign + word[0];
		}
		if (this.isOp(target) && target.value in OPEN_TO_CLOSE) {
			this.pos = at + 1;
			const open = target.value;
			const close = OPEN_TO_CLOSE[open];
			const inner = this.parseExpr(close);
			if (this.isOp(this.peek(), close)) {
				this.pos++;
			}
			return sign + (open === "(" ? inner : `${open === "{" ? "\\{" : open}${inner}${close === "}" ? "\\}" : close}`);
		}
		return null;
	}
}

/** Converts typed text into LaTeX. Returns an empty string for blank input. */
export function textToLatex(input: string): string {
	const text = input.trim();
	if (!text) {
		return "";
	}
	if (text.includes("\\")) {
		return text;
	}
	return new Parser(tokenize(text)).parse();
}
