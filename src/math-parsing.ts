export interface MathRange {
	from: number;
	to: number;
	isInline: boolean;
}

export interface ParsedSelection {
	initialLatex: string;
	resultRenderTemplate: (result: string) => string;
}

export function isEscapedDollar(text: string, index: number): boolean {
	let backslashes = 0;
	for (let i = index - 1; i >= 0 && text[i] === "\\"; i -= 1) {
		backslashes += 1;
	}
	return backslashes % 2 === 1;
}

export function parseMathSelection(selectionText: string, inline: boolean): ParsedSelection {
	if (selectionText.length === 0) {
		const wrapper = inline ? "$" : "$$";
		return {
			resultRenderTemplate: (result) => (result.length > 0 ? `${wrapper}${result}${wrapper}` : ""),
			initialLatex: "",
		};
	}

	const blockStart = selectionText.indexOf("$$");
	if (blockStart >= 0) {
		const blockEnd = selectionText.indexOf("$$", blockStart + 2);
		if (blockEnd >= 0) {
			return {
				resultRenderTemplate: (result) =>
					selectionText.substring(0, blockStart) +
					"$$" +
					result +
					"$$" +
					selectionText.substring(blockEnd + 2),
				initialLatex: selectionText.substring(blockStart + 2, blockEnd),
			};
		}
	}

	const inlineStart = selectionText.indexOf("$");
	if (inlineStart >= 0) {
		const inlineEnd = selectionText.indexOf("$", inlineStart + 1);
		if (inlineEnd >= 0) {
			return {
				resultRenderTemplate: (result) =>
					selectionText.substring(0, inlineStart) +
					"$" +
					result +
					"$" +
					selectionText.substring(inlineEnd + 1),
				initialLatex: selectionText.substring(inlineStart + 1, inlineEnd),
			};
		}
	}

	return {
		resultRenderTemplate: (result) => result,
		initialLatex: selectionText,
	};
}

/** Resolve the exact delimiters for an existing MathPad widget. */
export function mathWidgetRange(source: string, from: number, to: number, inline: boolean): { from: number; to: number; text: string } | null {
	const size = inline ? 1 : 2;
	const delimiter = "$".repeat(size);
	if (!Number.isInteger(from) || !Number.isInteger(to) || from < size || to < from || to + size > source.length
		|| source.slice(from - size, from) !== delimiter || source.slice(to, to + size) !== delimiter
		|| (inline && (source[from - 2] === "$" || source[to + 1] === "$"))) return null;
	return { from: from - size, to: to + size, text: source.slice(from - size, to + size) };
}

export function findEnclosingMath(text: string, offset: number): { from: number; to: number } | null {
	let inlineStart: number | null = null;
	let blockStart: number | null = null;

	for (let index = 0; index < text.length; ) {
		if (text[index] !== "$" || isEscapedDollar(text, index)) {
			index += 1;
			continue;
		}

		const isBlock = text[index + 1] === "$";
		if (blockStart !== null) {
			if (isBlock) {
				const end = index + 2;
				if (offset > blockStart && offset < end) {
					return { from: blockStart, to: end };
				}
				blockStart = null;
				index = end;
				continue;
			}
			index += 1;
			continue;
		}

		if (inlineStart !== null) {
			const end = index + 1;
			if (offset > inlineStart && offset < end) {
				return { from: inlineStart, to: end };
			}
			inlineStart = null;
			index = end;
			continue;
		}

		if (isBlock) {
			blockStart = index;
			index += 2;
			continue;
		}

		inlineStart = index;
		index += 1;
	}

	return null;
}

/**
 * Masks fenced code blocks and inline code spans with spaces while preserving character offsets.
 */
export function maskCodeRegions(doc: string): string {
	const chars = doc.split("");
	const blank = (from: number, to: number) => {
		for (let i = from; i < to; i += 1) {
			if (chars[i] !== "\n") {
				chars[i] = " ";
			}
		}
	};

	let fence: { marker: string; length: number } | null = null;
	for (let lineStart = 0; lineStart <= doc.length; ) {
		let lineEnd = doc.indexOf("\n", lineStart);
		if (lineEnd === -1) {
			lineEnd = doc.length;
		}
		const line = doc.slice(lineStart, lineEnd);

		if (fence) {
			const closing = /^[\s>]*(`{3,}|~{3,})\s*$/.exec(line);
			if (closing && closing[1][0] === fence.marker && closing[1].length >= fence.length) {
				fence = null;
			}
			blank(lineStart, lineEnd);
		} else {
			const opening = /^[\s>]*(`{3,}|~{3,})/.exec(line);
			if (opening) {
				fence = { marker: opening[1][0], length: opening[1].length };
				blank(lineStart, lineEnd);
			} else {
				for (let i = 0; i < line.length; ) {
					if (line[i] !== "`") {
						i += 1;
						continue;
					}
					let runEnd = i;
					while (line[runEnd] === "`") {
						runEnd += 1;
					}
					const run = line.slice(i, runEnd);
					let close = line.indexOf(run, runEnd);
					while (close !== -1 && line[close + run.length] === "`") {
						close = line.indexOf(run, close + run.length + 1);
					}
					if (close === -1) {
						i = runEnd;
						continue;
					}
					blank(lineStart + i, lineStart + close + run.length);
					i = close + run.length;
				}
			}
		}

		lineStart = lineEnd + 1;
	}

	return chars.join("");
}

export function collectMathRanges(source: string): MathRange[] {
	const masked = maskCodeRegions(source);
	const ranges: MathRange[] = [];
	let inlineStart: number | null = null;
	let blockStart: number | null = null;

	for (let i = 0; i < masked.length; ) {
		if (masked[i] !== "$" || isEscapedDollar(masked, i)) {
			i += 1;
			continue;
		}
		const isBlock = masked[i + 1] === "$";
		if (blockStart !== null) {
			if (isBlock) {
				ranges.push({ from: blockStart, to: i, isInline: false });
				blockStart = null;
				i += 2;
				continue;
			}
			i += 1;
			continue;
		}
		if (inlineStart !== null) {
			ranges.push({ from: inlineStart, to: i, isInline: true });
			inlineStart = null;
			i += 1;
			continue;
		}
		if (isBlock) {
			blockStart = i + 2;
			i += 2;
			continue;
		}
		inlineStart = i + 1;
		i += 1;
	}

	return ranges;
}
