import { textToLatex } from "./text-to-latex";

const QUOTE = /^\s*(?:>\s*)*/;
const LIST = /^(?:[-*+]|\d+[.)])\s+(?:\[.\]\s+)?/;
const HEADING = /^#{1,6}\s+/;

export const EQUATION_COMMANDS = [
	{ mode: "line", name: "equation", hint: "Turn this line into an equation" },
	{ mode: "block", name: "equation block", hint: "Turn this paragraph into an equation" },
	{ mode: "inline", name: "equation inline", hint: "Insert math here without changing the rest of the line" },
] as const;

export type EquationMode = (typeof EQUATION_COMMANDS)[number]["mode"];

/** Finds a partly or fully typed "/equation" ending at the cursor. */
export function matchEquationTrigger(before: string): { query: string; start: number } | null {
	const match = /(?:^|\s)\/(eq[a-z]*(?: [a-z]*)?)$/i.exec(before);
	if (!match) {
		return null;
	}
	const query = match[1].toLowerCase();
	if (!EQUATION_COMMANDS.some((command) => command.name.startsWith(query))) {
		return null;
	}
	return { query, start: before.length - match[1].length - 1 };
}

/** Splits off the quote or list markup that has to stay outside the formula. */
export function splitPrefix(line: string): { first: string; rest: string; body: string } {
	const quote = QUOTE.exec(line)?.[0] ?? "";
	const after = line.slice(quote.length);
	const list = LIST.exec(after)?.[0];
	if (list) {
		return { first: quote + list, rest: quote + " ".repeat(list.length), body: after.slice(list.length) };
	}
	return { first: quote, rest: quote, body: after.replace(HEADING, "") };
}

function lineToLatex(line: string): string {
	const text = line.trim();
	const wrapped = /^\$([^$]+)\$$/.exec(text);
	return textToLatex(wrapped ? wrapped[1] : text);
}

/** Builds a $$ block from note lines. The cursor is relative to the first line of the block. */
export function buildEquationBlock(source: string[]): { lines: string[]; cursor: { line: number; ch: number } } {
	const prefix = splitPrefix(source[0] ?? "");
	let body = [prefix.body, ...source.slice(1).map((line) => splitPrefix(line).body)]
		.map(lineToLatex)
		.filter((line) => line.length > 0);
	let cursorLine = 0;
	if (body.length > 1) {
		const rows = body.map((row, i) => row.replace("=", "&=") + (i < body.length - 1 ? " \\\\" : ""));
		cursorLine = rows.length;
		body = ["\\begin{aligned}", ...rows, "\\end{aligned}"];
	}
	if (body.length === 0) {
		body = [""];
	}
	return {
		lines: [`${prefix.first}$$`, ...body.map((line) => prefix.rest + line), `${prefix.rest}$$`],
		cursor: { line: cursorLine + 1, ch: prefix.rest.length + body[cursorLine].length },
	};
}

/** The run of plain text lines around `index` that "/equation block" converts together. */
export function paragraphRange(lines: string[], index: number): [number, number] {
	const depth = (line: string) => (QUOTE.exec(line)?.[0] ?? "").replace(/\s/g, "").length;
	const plain = (line: string) => {
		const after = line.replace(QUOTE, "");
		return after.trim() !== "" && !LIST.test(after) && !HEADING.test(after) && !/^(\||```|~~~|\$\$|---)/.test(after);
	};
	let from = index;
	let to = index;
	const joins = (i: number) => plain(lines[i]) && !lines[i].includes("$$") && depth(lines[i]) === depth(lines[index]);
	if (plain(lines[index])) {
		while (from > 0 && joins(from - 1)) {
			from -= 1;
		}
		while (to < lines.length - 1 && joins(to + 1)) {
			to += 1;
		}
	}
	return [from, to];
}
