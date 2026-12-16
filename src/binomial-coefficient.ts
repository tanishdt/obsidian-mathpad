import type { Editor, EditorPosition } from "obsidian";

export const BINOMIAL_LATEX = "\\binom{n}{k}";
export const BINOMIAL_SLASH_NAME = "n choose k";

interface MathSymbolsPlugin {
	manifest?: { version?: string };
	settings?: { slashEnabled?: boolean; trigger?: string };
}

/** Share the slash trigger with Math Symbols only when its compatible editor menu is active. */
export function shouldYieldBinomialSlash(plugin: MathSymbolsPlugin | undefined): boolean {
	const version = /^(\d+)\.(\d+)\.(\d+)$/.exec(plugin?.manifest?.version ?? "");
	if (!version || !plugin?.settings?.slashEnabled || plugin.settings.trigger !== "/") return false;
	const [, major, minor, patch] = version.map(Number);
	return major > 1 || (major === 1 && (minor > 3 || (minor === 3 && patch >= 1)));
}

function isInsideInlineCode(before: string): boolean {
	let open = 0;
	for (const run of before.matchAll(/\\.|`+/g)) {
		if (run[0][0] !== "`") continue;
		if (open === 0) open = run[0].length;
		else if (open === run[0].length) open = 0;
	}
	return open !== 0;
}

/** Only take this specific completed phrase, not another plugin's shorter slash queries. */
export function matchBinomialSlash(before: string): { query: string; start: number } | null {
	const alias = /(?:^|\s)(\/n[ \t]+choose[ \t]+k)$/i.exec(before);
	if (!alias) return null;
	const start = before.length - alias[1].length;
	if (isInsideInlineCode(before.slice(0, start))) return null;
	return { start, query: BINOMIAL_SLASH_NAME };
}

export function insertBinomialSlash(editor: Pick<Editor, "replaceRange" | "setCursor">, from: EditorPosition, to: EditorPosition): void {
	const value = `$${BINOMIAL_LATEX}$`;
	editor.replaceRange(value, from, to);
	editor.setCursor({ line: from.line, ch: from.ch + value.length });
}
