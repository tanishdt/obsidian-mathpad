export const RENDERED_EQUATION_SIZES = [75, 90, 100, 115, 125, 150, 175, 200] as const;
const equationSizeVariable = "--mathpad-rendered-equation-zoom";

export function normalizeEquationSize(value: unknown): number {
	return RENDERED_EQUATION_SIZES.find((size) => size === value) ?? 100;
}

export function applyEquationSize(style: Pick<CSSStyleDeclaration, "setProperty" | "removeProperty">, value: unknown): void {
	const size = normalizeEquationSize(value);
	if (size === 100) {
		style.removeProperty(equationSizeVariable);
	} else {
		style.setProperty(equationSizeVariable, String(size / 100));
	}
}
