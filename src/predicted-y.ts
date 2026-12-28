import type { MathfieldElement } from "mathlive";

export const PREDICTED_Y_LATEX = String.raw`\hat{y}`;

/** Shared by the inline, full-line and expanded equation toolbar buttons. */
export function insertPredictedY(field: Pick<MathfieldElement, "insert" | "focus">): void {
	field.insert(PREDICTED_Y_LATEX, { format: "latex", insertionMode: "replaceSelection", selectionMode: "after" });
	field.focus();
}
