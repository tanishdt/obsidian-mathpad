/**
 * Equation alignment is stored inside the $$ block as a TeX comment, so notes stay
 * plain LaTeX that any renderer accepts (comments are ignored by MathJax, KaTeX and LaTeX):
 *
 *   $$
 *   x = y
 *   % mathpad-align: left
 *   $$
 *
 * Centred is the default and has no marker.
 */

export type EquationAlign = "left" | "center" | "right";

export const ALIGN_MARKER = /\n?[ \t]*%[ \t]*mathpad-align:[ \t]*(left|right|center)[ \t]*(?:\r?\n[ \t]*)?$/;

export function readAlignment(latex: string): { body: string; align: EquationAlign } {
	const match = ALIGN_MARKER.exec(latex);
	if (!match) {
		return { body: latex, align: "center" };
	}
	return { body: latex.slice(0, match.index), align: match[1] as EquationAlign };
}

export function withAlignment(body: string, align: EquationAlign): string {
	const clean = readAlignment(body).body;
	return align === "center" ? clean : `${clean}\n% mathpad-align: ${align}\n`;
}

/** Finds the alignment of the $$ block that contains the given lines of a note. */
export function alignmentOfSection(lines: string[]): EquationAlign {
	const text = lines.join("\n");
	const open = text.indexOf("$$");
	const close = text.lastIndexOf("$$");
	if (open < 0 || close <= open) {
		return "center";
	}
	return readAlignment(text.slice(open + 2, close)).align;
}
