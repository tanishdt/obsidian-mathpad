import type { App } from "obsidian";
import type { MathfieldElement } from "mathlive";
import { syntaxTree } from "@codemirror/language";
import { Prec, type Extension } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import {
	parseShorthands,
	PRESET_SHORTHANDS,
	toMathfieldSnippet,
	toSourceSnippet,
} from "./shorthands-core";

export const QUICK_LATEX_PLUGIN_ID = "quick-latex";
export const LATEX_SUITE_PLUGIN_ID = "obsidian-latex-suite";

let activeShorthands = new Map<string, string>();
let maxKeyLength = 0;
let sourceModeEnabled: () => boolean = () => false;

export function setActiveShorthands(options: {
	preset: boolean;
	custom: string;
	inSourceMode: () => boolean;
}): void {
	activeShorthands = new Map([
		...(options.preset ? parseShorthands(PRESET_SHORTHANDS) : []),
		...parseShorthands(options.custom),
	]);
	maxKeyLength = Math.max(0, ...Array.from(activeShorthands.keys(), (key) => key.length));
	sourceModeEnabled = options.inSourceMode;
}

export function expandShorthandInMathfield(mfe: MathfieldElement): boolean {
	if (activeShorthands.size === 0 || mfe.mode !== "math" || !mfe.selectionIsCollapsed) {
		return false;
	}
	const end = mfe.position;
	let word = "";
	for (let start = end - 1; start >= 0 && word.length <= maxKeyLength; start -= 1) {
		const ch = mfe.getValue(start, start + 1, "latex");
		if (!/^[A-Za-z]$/.test(ch)) {
			break;
		}
		word = ch + word;
	}
	const snippet = activeShorthands.get(word);
	if (!snippet) {
		return false;
	}
	mfe.selection = { ranges: [[end - word.length, end]] };
	mfe.insert(toMathfieldSnippet(snippet), { format: "latex", selectionMode: "placeholder" });
	return true;
}

export function attachShorthands(mfe: MathfieldElement): void {
	mfe.addEventListener(
		"keydown",
		(event: KeyboardEvent) => {
			if (event.key !== " " || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
				return;
			}
			if (expandShorthandInMathfield(mfe)) {
				event.preventDefault();
				event.stopPropagation();
			}
		},
		{ capture: true }
	);
}

function isInMathSource(view: EditorView, pos: number): boolean {
	const node = syntaxTree(view.state).resolveInner(pos, -1);
	if (/math/.test(node.name) && !/math-end/.test(node.name)) {
		return true;
	}
	const line = view.state.doc.lineAt(pos);
	const before = line.text.slice(0, pos - line.from).replace(/\\\$/g, "");
	return (before.match(/\$/g) ?? []).length % 2 === 1;
}

function expandShorthandInSource(view: EditorView): boolean {
	if (activeShorthands.size === 0 || !sourceModeEnabled()) {
		return false;
	}
	const range = view.state.selection.main;
	if (!range.empty || view.state.selection.ranges.length > 1) {
		return false;
	}
	const line = view.state.doc.lineAt(range.head);
	const before = line.text.slice(0, range.head - line.from);
	const match = /(^|[^A-Za-z\\])([A-Za-z]+)$/.exec(before);
	const snippet = match ? activeShorthands.get(match[2]) : undefined;
	if (!match || !snippet || !isInMathSource(view, range.head)) {
		return false;
	}
	const from = range.head - match[2].length;
	const { text, cursor } = toSourceSnippet(snippet);
	view.dispatch({
		changes: { from, to: range.head, insert: text },
		selection: { anchor: from + cursor },
		userEvent: "input.complete",
	});
	return true;
}

export function shorthandSourceExtension(): Extension {
	return Prec.high(keymap.of([{ key: "Space", run: expandShorthandInSource }]));
}

export function isCommunityPluginEnabled(app: App, id: string): boolean {
	const plugins = (app as unknown as { plugins?: { enabledPlugins?: Set<string> } }).plugins;
	return plugins?.enabledPlugins?.has(id) ?? false;
}

export async function readQuickLatexShorthands(app: App): Promise<Map<string, string>> {
	const path = `${app.vault.configDir}/plugins/${QUICK_LATEX_PLUGIN_ID}/data.json`;
	try {
		if (!(await app.vault.adapter.exists(path))) {
			return new Map();
		}
		const data = JSON.parse(await app.vault.adapter.read(path)) as Record<string, unknown>;
		const rawEntries =
			typeof data.customShorthand_parameter === "string"
				? [data.customShorthand_parameter]
				: Object.values(data).filter((v): v is string => typeof v === "string" && v.includes(":::"));
		return new Map(rawEntries.flatMap((text) => [...parseShorthands(text)]));
	} catch {
		return new Map();
	}
}
