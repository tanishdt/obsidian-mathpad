export interface MathPadSettings {
	renderedEquationSize: number;
	enableInlineEditorMode: boolean;
	enableInlineMathWidgets: boolean;
	enableBlockMathWidgets: boolean;
	hideRenderedInlineMath: boolean;
	hideRenderedBlockMath: boolean;
	immediateInlineUpdate: boolean;
	arrowKeyNavigation: boolean;
	editOnlyAtCursor: boolean;
	equationSlash: boolean;
	shorthandPreset: boolean;
	shorthands: string;
	shorthandsInSource: "auto" | "on" | "off";
	quickLatexImportOffered: boolean;
	welcomeShown: boolean;
	helpTipShown: boolean;
	drawAutoRecognize: boolean;
	drawShowGuideLines: boolean;
	drawStrokeWidth: number;
}

export const DEFAULT_SETTINGS: MathPadSettings = {
	renderedEquationSize: 100,
	enableInlineEditorMode: true,
	enableInlineMathWidgets: true,
	enableBlockMathWidgets: true,
	hideRenderedInlineMath: true,
	hideRenderedBlockMath: true,
	immediateInlineUpdate: true,
	arrowKeyNavigation: true,
	editOnlyAtCursor: false,
	equationSlash: true,
	shorthandPreset: false,
	shorthands: "",
	shorthandsInSource: "auto",
	quickLatexImportOffered: false,
	welcomeShown: false,
	helpTipShown: false,
	drawAutoRecognize: true,
	drawShowGuideLines: true,
	drawStrokeWidth: 3,
};
