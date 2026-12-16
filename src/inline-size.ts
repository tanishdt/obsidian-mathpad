// These are native TeX size declarations, scoped to a single inline math group.
// The note still renders in MathJax when MathPad is disabled.
export const INLINE_SIZES = [
	{ command: "", label: "Default", scale: 1 },
	{ command: "large", label: "Large", scale: 1.2 },
	{ command: "Large", label: "Larger", scale: 1.44 },
	{ command: "LARGE", label: "Extra large", scale: 1.73 },
	{ command: "huge", label: "Huge", scale: 2.07 },
] as const;

export type InlineSize = (typeof INLINE_SIZES)[number]["command"];

export function inlineSizeChoice(command: string | undefined): (typeof INLINE_SIZES)[number] {
	return INLINE_SIZES.find((size) => size.command === command) ?? INLINE_SIZES[0];
}

/** Only recognize a size declaration when its group encloses the whole formula. */
export function readInlineSize(latex: string): { body: string; size: InlineSize } {
	const trimmed = latex.trim();
	const opening = /^\{\\(large|Large|LARGE|huge) /.exec(trimmed);
	if (!opening) return { body: latex.trim() ? latex : "", size: "" };
	let depth = 1;
	for (let i = opening[0].length; i < trimmed.length; i++) {
		const char = trimmed[i];
		if (char === "\\") {
			i++;
			continue;
		}
		if (char === "{") depth++;
		if (char === "}" && --depth === 0) {
			if (i === trimmed.length - 1) return { body: trimmed.slice(opening[0].length, i), size: inlineSizeChoice(opening[1]).command };
			break;
		}
	}
	return { body: latex, size: "" };
}

export function withInlineSize(body: string, size: InlineSize): string {
	if (!size || !body.trim()) return body;
	return "{\\" + size + " " + body + "}";
}
