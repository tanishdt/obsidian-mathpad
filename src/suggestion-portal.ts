type Bounds = { left: number; top: number; bottom: number };

export function mapFrameBounds(bounds: Bounds, frame: DOMRect, width: number, height: number, borderLeft: number, borderTop: number): Bounds {
	const xScale = width > 0 ? frame.width / width : 1;
	const yScale = height > 0 ? frame.height / height : 1;
	return {
		left: frame.left + (borderLeft + bounds.left) * xScale,
		top: frame.top + (borderTop + bounds.top) * yScale,
		bottom: frame.top + (borderTop + bounds.bottom) * yScale,
	};
}

/** Walk only accessible parent frames. An Obsidian Canvas editor lives in a scaled iframe. */
function enclosingFrames(doc: Document): HTMLElement[] {
	const frames: HTMLElement[] = [];
	let win = doc.defaultView;
	while (win) {
		const frame = win.frameElement as HTMLElement | null;
		if (!frame) break;
		frames.push(frame);
		win = frame.ownerDocument.defaultView;
	}
	return frames;
}

export function suggestionPortal(field: HTMLElement): { doc: Document; bounds: Bounds } {
	let doc = field.ownerDocument;
	let bounds: Bounds = field.getBoundingClientRect();
	for (const frame of enclosingFrames(doc)) {
		bounds = mapFrameBounds(bounds, frame.getBoundingClientRect(), frame.offsetWidth, frame.offsetHeight, frame.clientLeft, frame.clientTop);
		doc = frame.ownerDocument;
	}
	return { doc, bounds };
}
