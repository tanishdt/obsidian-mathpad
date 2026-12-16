import { observeMathfieldValue } from "./mathfield-value";
import type { MathfieldElement } from "mathlive";
import { type Menu, Notice } from "obsidian";
import { registerBundledMathFonts } from "./fonts";
import { cancelAcrossEquation, toggleCancelText } from "./cancel";
import { attachShorthands } from "./shorthands";
import { STACK_EDITABLE, STACK_PREVIEW } from "./stack-template";
import { attachStatisticsCommands } from "./statistics-commands";

type MathfieldElementCtor = typeof import("mathlive")["MathfieldElement"];

let mathfieldCtor: MathfieldElementCtor | null = null;
let loadPromise: Promise<MathfieldElementCtor> | null = null;

export interface MathfieldConfig {
	initialValue: string;
	inline: boolean;
	id?: string;
	onInput?: (value: string) => void;
}

export interface FormulaTarget {
	isOpen(): boolean;
	insert(latex: string): void;
	addedMessage: string;
	closedMessage: string;
}

function shouldSuppressMathliveAssetWarning(args: unknown[]): boolean {
	const [first] = args;
	if (Array.isArray(first)) {
		return first.some(
			(entry) =>
				typeof entry === "string" &&
				(entry.includes("getFileUrl") || entry.includes("node_modules/mathlive/dist/mathlive"))
		);
	}
	if (typeof first === "string") {
		return (
			first.includes("Can't use relative paths to specify assets location") ||
			first.includes('Invalid URL "./fonts"') ||
			first.includes("source file location could not be determined")
		);
	}
	return false;
}

async function loadMathfieldCtor(): Promise<MathfieldElementCtor> {
	if (mathfieldCtor) {
		return mathfieldCtor;
	}
	if (!loadPromise) {
		const originalError = console.error;
		console.error = (...args: unknown[]) => {
			if (shouldSuppressMathliveAssetWarning(args)) {
				return;
			}
			originalError(...args);
		};
		loadPromise = import("mathlive")
			.then((mod) => {
				mathfieldCtor = mod.MathfieldElement;
				return mathfieldCtor;
			})
			.finally(() => {
				console.error = originalError;
			});
	}
	return loadPromise;
}

export async function ensureMathfieldRegistered(doc: Document = activeDocument): Promise<void> {
	const loaded = await loadMathfieldCtor();
	registerBundledMathFonts(doc);

	if (customElements.get("math-field") === undefined) {
		customElements.define("math-field", loaded);
	}

	const MathfieldCtor = customElements.get("math-field") as MathfieldElementCtor;
	MathfieldCtor.fontsDirectory = null;
	MathfieldCtor.soundsDirectory = null;
	mathfieldCtor = MathfieldCtor;
}

let activeMenu: Menu | null = null;

export function hideShownMenu(): boolean {
	if (!activeMenu) {
		return false;
	}
	activeMenu.hide();
	return true;
}

export function showMenuBelow(menu: Menu, button: HTMLElement, alignStart = false): void {
	const doc = button.doc;
	activeMenu = menu;
	const closeOnEscape = (event: KeyboardEvent) => {
		if (event.key !== "Escape") {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
		menu.hide();
	};
	doc.addEventListener("keydown", closeOnEscape, true);
	button.setAttr("aria-expanded", "true");
	button.parentElement?.addClass("mathpad-menu-open");
	menu.onHide(() => {
		button.parentElement?.removeClass("mathpad-menu-open");
		if (activeMenu === menu) {
			activeMenu = null;
		}
		doc.removeEventListener("keydown", closeOnEscape, true);
		button.setAttr("aria-expanded", "false");
	});

	const rect = button.getBoundingClientRect();
	const width = alignStart ? undefined : rect.width;
	menu.showAtPosition({ x: rect.left, y: rect.bottom + (alignStart ? 4 : 0), width }, doc);
}

export function moveVirtualKeyboard(container: HTMLElement): void {
	const keyboard = activeWindow.mathVirtualKeyboard;
	if (keyboard.container === container) {
		return;
	}
	if (keyboard.visible) {
		try {
			keyboard.hide();
		} catch (err) {
			console.warn("MathPad: couldn't close the virtual math keyboard", err);
		}
	}
	keyboard.container = container;
}

export function releaseVirtualKeyboardFrom(doc: Document, mainContainer: HTMLElement): void {
	if (activeWindow.mathVirtualKeyboard.container?.doc === doc) {
		moveVirtualKeyboard(mainContainer);
	}
}

type PopoutWindow = Window & { CSSStyleSheet: typeof CSSStyleSheet };
const sheetToText = (sheet: CSSStyleSheet) =>
	Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n");

let cachedMathfieldCss: string[] | undefined;
const popoutSheets = new WeakMap<Window, CSSStyleSheet[]>();

function styleMathfieldInPopout(mfe: MathfieldElement): void {
	const win = mfe.win as PopoutWindow;
	if (win === activeWindow || !mfe.shadowRoot || !mathfieldCtor) {
		return;
	}
	cachedMathfieldCss ??= Array.from(new mathfieldCtor().shadowRoot?.adoptedStyleSheets ?? [], sheetToText);
	let sheets = popoutSheets.get(win);
	if (!sheets) {
		sheets = cachedMathfieldCss.map((css) => {
			const sheet = new win.CSSStyleSheet();
			sheet.replaceSync(css);
			return sheet;
		});
		popoutSheets.set(win, sheets);
	}
	mfe.shadowRoot.adoptedStyleSheets = sheets;
}

let coarseRowSheet: CSSStyleSheet | undefined;

function keepTogglesInRow(mfe: MathfieldElement): void {
	if (mfe.win !== activeWindow || !mfe.shadowRoot) {
		return;
	}
	if (!coarseRowSheet) {
		coarseRowSheet = new CSSStyleSheet();
		coarseRowSheet.replaceSync(
			"@media (pointer: coarse) { .ML__toggles--vertical { flex-direction: row; align-items: flex-start; gap: 4px; } }"
		);
	}
	const sheets = mfe.shadowRoot.adoptedStyleSheets;
	if (!sheets.includes(coarseRowSheet)) {
		mfe.shadowRoot.adoptedStyleSheets = [...sheets, coarseRowSheet];
	}
}

export function fitVirtualKeyboardSpace(): void {
	const keyboard = activeWindow.mathVirtualKeyboard as typeof activeWindow.mathVirtualKeyboard & {
		originalContainerBottomPadding?: string | null;
	};
	const body = activeDocument.body;
	keyboard.originalContainerBottomPadding = "";
	const plate =
		keyboard.visible && keyboard.container === body
			? body.querySelector<HTMLElement>(".ML__keyboard .MLK__plate")
			: null;
	const space = plate ? `${Math.max(plate.offsetHeight - 1, 0)}px` : "";
	if (body.style.paddingBottom !== space) {
		body.style.paddingBottom = space;
	}
}

export function styleVirtualKeyboardInPopout(): void {
	const keyboard = activeWindow.mathVirtualKeyboard;
	const doc = keyboard.container?.doc;
	const mainDoc = activeDocument;
	if (!keyboard.visible || !doc || doc === mainDoc) {
		return;
	}
	const win = doc.win as PopoutWindow;
	const present = new Set(Array.from(doc.adoptedStyleSheets, sheetToText));
	const copies: CSSStyleSheet[] = [];
	for (const sheet of mainDoc.adoptedStyleSheets) {
		const css = sheetToText(sheet);
		if (present.has(css)) {
			continue;
		}
		const copy = new win.CSSStyleSheet();
		copy.replaceSync(css);
		copies.push(copy);
		present.add(css);
	}
	if (copies.length > 0) {
		doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, ...copies];
	}
}

const KEYBOARD_TAP_MS = 800;
let lastKeyboardTapAt = 0;
const keyboardTapStoppers = new Map<Document, () => void>();

function watchKeyboardTaps(doc: Document): void {
	if (keyboardTapStoppers.has(doc)) {
		return;
	}
	const onTap = (event: Event) => {
		const target = event.target as Element | null;
		if (!target?.closest?.(".ML__keyboard")) {
			return;
		}
		lastKeyboardTapAt = Date.now();
		if (event.type !== "pointerdown" && target.closest("[data-layer]")) {
			event.preventDefault();
		}
	};
	const opts = { capture: true, passive: false };
	for (const type of ["pointerdown", "touchstart", "mousedown"]) {
		doc.addEventListener(type, onTap, opts);
	}
	keyboardTapStoppers.set(doc, () => {
		for (const type of ["pointerdown", "touchstart", "mousedown"]) {
			doc.removeEventListener(type, onTap, opts);
		}
	});
}

export function stopWatchingKeyboardTaps(): void {
	for (const stop of keyboardTapStoppers.values()) {
		stop();
	}
	keyboardTapStoppers.clear();
}

function keepFocusOnKeyboardTaps(mfe: MathfieldElement): void {
	mfe.addEventListener("focus", () => watchKeyboardTaps(mfe.doc));
	mfe.addEventListener("blur", () => {
		if (
			Date.now() - lastKeyboardTapAt > KEYBOARD_TAP_MS ||
			!activeWindow.mathVirtualKeyboard.visible ||
			!mfe.isConnected
		) {
			return;
		}
		const selection = mfe.selection;
		mfe.focus();
		mfe.selection = selection;
	});
}

export function closeMathfieldMenu(mfe: MathfieldElement): boolean {
	const layer = mfe.shadowRoot?.querySelector(".ui-menu-container")?.parentElement;
	layer?.dispatchEvent(new MouseEvent("click"));
	return Boolean(layer);
}

function closeMenuFromOutside(mfe: MathfieldElement): void {
	let stop: (() => void) | null = null;
	const watch = () => {
		if (stop) {
			return;
		}
		const doc = mfe.doc;
		const onPointerDown = (event: PointerEvent) => {
			const path = event.composedPath();
			if (path.some((target) => (target as Element).classList?.contains("ui-menu-container"))) {
				return;
			}
			stop?.();
			const toggle = mfe.shadowRoot?.querySelector("[part=menu-toggle]");
			if (closeMathfieldMenu(mfe) && toggle && path.includes(toggle)) {
				event.preventDefault();
				event.stopPropagation();
			}
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape") {
				return;
			}
			stop?.();
			if (closeMathfieldMenu(mfe)) {
				event.preventDefault();
				event.stopPropagation();
			}
		};
		doc.addEventListener("pointerdown", onPointerDown, true);
		doc.addEventListener("keydown", onKeyDown, true);
		stop = () => {
			doc.removeEventListener("pointerdown", onPointerDown, true);
			doc.removeEventListener("keydown", onKeyDown, true);
			stop = null;
		};
	};
	mfe.addEventListener("pointerdown", watch, true);
	mfe.addEventListener("contextmenu", watch, true);
}

export function createMathfield(config: MathfieldConfig): MathfieldElement {
	if (!mathfieldCtor) {
		throw new Error("MathPad: math-field element was not registered before creation.");
	}

	const mfe = new mathfieldCtor();
	mfe.addClass("mathpad-field");
	if (config.id) {
		mfe.id = config.id;
	}
	mfe.defaultMode = config.inline ? "inline-math" : "math";
	const latexEnter = attachStatisticsCommands(mfe);
	mfe.value = config.initialValue;
	mfe.addEventListener("mount", () => {
		styleMathfieldInPopout(mfe);
		if (!config.inline && !config.id) {
			keepTogglesInRow(mfe);
		}
	});
	closeMenuFromOutside(mfe);
	attachShorthands(mfe);
	keepFocusOnKeyboardTaps(mfe);

	if (!config.inline) {
		mfe.addEventListener("keydown", (event: KeyboardEvent) => {
			if (
				event.key !== "Enter" || latexEnter.has(event) || event.defaultPrevented || mfe.mode === "latex" ||
				event.ctrlKey ||
				event.metaKey ||
				event.altKey ||
				event.shiftKey
			) {
				return;
			}
			event.preventDefault();
			event.stopPropagation();
			mfe.executeCommand("addRowAfter");
		});
	}

	if (config.onInput) {
		observeMathfieldValue(mfe, config.onInput);
	}

	return mfe;
}

export function insertIntoMathfield(mathfield: MathfieldElement, latex: string): void {
	if (latex === STACK_PREVIEW) {
		mathfield.insert(STACK_EDITABLE, { insertionMode: "insertAfter", selectionMode: "placeholder", format: "latex" });
		return;
	}
	if (!mathfield.value.trim()) {
		mathfield.value = latex;
		return;
	}
	mathfield.insert(latex, { insertionMode: "insertAfter", selectionMode: "after", format: "latex" });
}

export function mathfieldTarget(options: {
	mathfield: MathfieldElement;
	onValueChange?: (value: string) => void;
}): FormulaTarget {
	const { mathfield, onValueChange } = options;
	return {
		isOpen: () => mathfield.isConnected,
		insert: (latex) => {
			insertIntoMathfield(mathfield, latex);
			onValueChange?.(mathfield.value);
		},
		addedMessage: "Formula added",
		closedMessage: "The formula was closed before inserting.",
	};
}

export function noticeWithAction(
	message: string,
	actionLabel: string,
	onClick: () => void,
	duration = 15000
): void {
	const notice = new Notice(
		createFragment((frag) => {
			frag.appendText(message + " ");
			const button = frag.createEl("button", { cls: "mathpad-notice-btn", text: actionLabel });
			button.addEventListener("click", (event) => {
				event.stopPropagation();
				notice.hide();
				onClick();
			});
		}),
		duration
	);
}

export type CancelOutcome = "both" | "single" | "none";

/**
 * Crosses out the selected term (or the symbol just before the cursor when nothing is selected).
 * With `bothSides`, the same term on the other side of the equals sign is crossed out too.
 */
export function cancelTerm(mfe: MathfieldElement, bothSides: boolean): CancelOutcome {
	if (!mfe.isConnected) {
		return "none";
	}
	mfe.focus();
	const range = () => mfe.selection.ranges[0];
	if (!range() || range()[0] === range()[1]) {
		mfe.executeCommand("extendSelectionBackward");
	}
	const [start, end] = range() ?? [0, 0];
	if (start === end) {
		return "none";
	}
	const selected = mfe.getValue(Math.min(start, end), Math.max(start, end), "latex");
	if (selected.trim() === "") {
		return "none";
	}
	if (bothSides) {
		const result = cancelAcrossEquation(mfe.getValue("latex"), selected);
		if (result && result.sides >= 2) {
			mfe.value = result.latex;
			mfe.position = mfe.lastOffset;
			return "both";
		}
	}
	mfe.insert(toggleCancelText(selected), { format: "latex", selectionMode: "item" });
	return "single";
}

/** Ctrl/Cmd+Shift+X crosses out on both sides; Ctrl/Cmd+Alt+X crosses out just the selected term. */
export function bindCancelShortcuts(mfe: MathfieldElement, done: (outcome: CancelOutcome, bothSides: boolean) => void): void {
	mfe.addEventListener(
		"keydown",
		(event: KeyboardEvent) => {
			if ((!event.ctrlKey && !event.metaKey) || event.code !== "KeyX" || (!event.shiftKey && !event.altKey)) {
				return;
			}
			event.preventDefault();
			event.stopPropagation();
			const bothSides = event.shiftKey && !event.altKey;
			done(cancelTerm(mfe, bothSides), bothSides);
		},
		true
	);
}

export function cancelNotice(outcome: CancelOutcome, bothSides: boolean): void {
	if (outcome === "none") {
		new Notice("Select a term first, or put the cursor right after it.");
	} else if (outcome === "single" && bothSides) {
		new Notice("No matching term on the other side, so only this one was crossed out.");
	}
}
