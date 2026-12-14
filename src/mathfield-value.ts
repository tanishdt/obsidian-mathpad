import type { MathfieldElement } from "mathlive";

/**
 * LaTeX completion can change the rendered equation without a second input event.
 * Read the committed value after leaving the command buffer as well as on input.
 */
export function observeMathfieldValue(mfe: MathfieldElement, onValue: (value: string) => void): void {
	let wasInLatex = mfe.mode === "latex";
	mfe.addEventListener("mode-change", () => {
		const inLatex = mfe.mode === "latex";
		if (wasInLatex && !inLatex) {
			queueMicrotask(() => {
				if (mfe.isConnected && mfe.mode !== "latex") onValue(mfe.value);
			});
		}
		wasInLatex = inLatex;
	});
	mfe.addEventListener("input", () => {
		if (mfe.mode !== "latex") onValue(mfe.value);
	});
}
