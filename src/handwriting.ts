import { SYMBOL_TEMPLATES, type Point, type SymbolKind, type SymbolTemplate } from "./handwriting-templates";

export type { Point, SymbolKind };

export interface Stroke {
	points: Point[];
	width?: number;
}

export interface BBox {
	minX: number;
	minY: number;
	maxX: number;
	maxY: number;
	width: number;
	height: number;
	cx: number;
	cy: number;
}

export interface SymbolCandidate {
	latex: string;
	score: number;
	kind: SymbolKind;
}

export interface RecognizedToken {
	id: string;
	latex: string;
	bbox: BBox;
	strokeIndices: number[];
	candidates: SymbolCandidate[];
	isHorizontalBar: boolean;
	isRadical: boolean;
	isBigOp: boolean;
	kind: SymbolKind;
}

export interface RecognitionResult {
	latex: string;
	tokens: RecognizedToken[];
}

const RESAMPLE_POINTS = 24;

// --- Geometry helpers ---

export function computeBBox(strokes: Stroke[]): BBox {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;

	for (const s of strokes) {
		for (const [x, y] of s.points) {
			if (x < minX) minX = x;
			if (y < minY) minY = y;
			if (x > maxX) maxX = x;
			if (y > maxY) maxY = y;
		}
	}

	if (!Number.isFinite(minX)) {
		return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0, cx: 0, cy: 0 };
	}

	const width = maxX - minX;
	const height = maxY - minY;
	return {
		minX,
		minY,
		maxX,
		maxY,
		width,
		height,
		cx: (minX + maxX) / 2,
		cy: (minY + maxY) / 2,
	};
}

function unionBBox(boxes: BBox[]): BBox {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const b of boxes) {
		if (b.minX < minX) minX = b.minX;
		if (b.minY < minY) minY = b.minY;
		if (b.maxX > maxX) maxX = b.maxX;
		if (b.maxY > maxY) maxY = b.maxY;
	}
	return {
		minX,
		minY,
		maxX,
		maxY,
		width: maxX - minX,
		height: maxY - minY,
		cx: (minX + maxX) / 2,
		cy: (minY + maxY) / 2,
	};
}

function pathLength(points: Point[]): number {
	let total = 0;
	for (let i = 1; i < points.length; i++) {
		total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
	}
	return total;
}

function cleanPoints(points: Point[]): Point[] {
	if (points.length <= 2) {
		return points.slice();
	}
	const filtered: Point[] = [points[0]];
	for (let i = 1; i < points.length - 1; i++) {
		const prev = filtered[filtered.length - 1];
		if (Math.hypot(points[i][0] - prev[0], points[i][1] - prev[1]) >= 1.5) {
			filtered.push(points[i]);
		}
	}
	filtered.push(points[points.length - 1]);
	if (filtered.length <= 14) {
		return filtered;
	}
	const smoothed: Point[] = [filtered[0]];
	for (let i = 1; i < filtered.length - 1; i++) {
		const v1x = filtered[i][0] - filtered[i - 1][0];
		const v1y = filtered[i][1] - filtered[i - 1][1];
		const v2x = filtered[i + 1][0] - filtered[i][0];
		const v2y = filtered[i + 1][1] - filtered[i][1];
		const m1 = Math.hypot(v1x, v1y);
		const m2 = Math.hypot(v2x, v2y);
		const cosAngle = m1 > 1e-3 && m2 > 1e-3 ? (v1x * v2x + v1y * v2y) / (m1 * m2) : 1;
		// Preserve sharp corners (like \sqrt, 3, 5, 7, z) while smoothing dense stylus jitter.
		if (cosAngle < 0.65) {
			smoothed.push(filtered[i]);
			continue;
		}
		smoothed.push([
			0.2 * filtered[i - 1][0] + 0.6 * filtered[i][0] + 0.2 * filtered[i + 1][0],
			0.2 * filtered[i - 1][1] + 0.6 * filtered[i][1] + 0.2 * filtered[i + 1][1],
		]);
	}
	smoothed.push(filtered[filtered.length - 1]);
	return smoothed;
}

function resample(points: Point[], n: number): Point[] {
	if (points.length === 0) {
		return [];
	}
	if (points.length === 1) {
		return Array.from({ length: n }, () => [points[0][0], points[0][1]]);
	}
	const total = pathLength(points);
	if (total < 1e-3) {
		return Array.from({ length: n }, () => [points[0][0], points[0][1]]);
	}
	const step = total / (n - 1);
	const out: Point[] = [points[0]];
	let accum = 0;
	const src = points.slice();

	for (let i = 1; i < src.length; i++) {
		const dx = src[i][0] - src[i - 1][0];
		const dy = src[i][1] - src[i - 1][1];
		const d = Math.hypot(dx, dy);
		if (d < 1e-6) {
			continue;
		}
		if (accum + d >= step) {
			const t = (step - accum) / d;
			const qx = src[i - 1][0] + t * dx;
			const qy = src[i - 1][1] + t * dy;
			const q: Point = [qx, qy];
			out.push(q);
			src.splice(i, 0, q);
			accum = 0;
		} else {
			accum += d;
		}
	}

	while (out.length < n) {
		const last = points[points.length - 1];
		out.push([last[0], last[1]]);
	}
	return out.slice(0, n);
}

function normalizeStrokes(strokes: Point[][]): { uniform: Point[][]; stretched: Point[][]; aspect: number } {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const s of strokes) {
		for (const [x, y] of s) {
			if (x < minX) minX = x;
			if (y < minY) minY = y;
			if (x > maxX) maxX = x;
			if (y > maxY) maxY = y;
		}
	}
	const w = Math.max(maxX - minX, 1e-3);
	const h = Math.max(maxY - minY, 1e-3);
	const cx = (minX + maxX) / 2;
	const cy = (minY + maxY) / 2;
	const scale = Math.max(w, h);

	const uniform = strokes.map((s) =>
		resample(s, RESAMPLE_POINTS).map(([x, y]): Point => [0.5 + (x - cx) / scale, 0.5 + (y - cy) / scale])
	);
	const stretched = strokes.map((s) =>
		resample(s, RESAMPLE_POINTS).map(([x, y]): Point => [
			w < 1e-2 ? 0.5 : (x - minX) / w,
			h < 1e-2 ? 0.5 : (y - minY) / h,
		])
	);
	return { uniform, stretched, aspect: w / h };
}

function ccw(a: Point, b: Point, c: Point): number {
	return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function segmentsIntersect(a1: Point, a2: Point, b1: Point, b2: Point): boolean {
	if (
		Math.max(a1[0], a2[0]) < Math.min(b1[0], b2[0]) ||
		Math.max(b1[0], b2[0]) < Math.min(a1[0], a2[0]) ||
		Math.max(a1[1], a2[1]) < Math.min(b1[1], b2[1]) ||
		Math.max(b1[1], b2[1]) < Math.min(a1[1], a2[1])
	) {
		return false;
	}
	const d1 = ccw(a1, a2, b1);
	const d2 = ccw(a1, a2, b2);
	const d3 = ccw(b1, b2, a1);
	const d4 = ccw(b1, b2, a2);
	return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

function strokesIntersect(a: Point[], b: Point[]): boolean {
	for (let i = 1; i < a.length; i++) {
		for (let j = 1; j < b.length; j++) {
			if (segmentsIntersect(a[i - 1], a[i], b[j - 1], b[j])) {
				return true;
			}
		}
	}
	return false;
}

function pointToSegmentDist(p: Point, a: Point, b: Point): number {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const lenSq = dx * dx + dy * dy;
	if (lenSq < 1e-6) {
		return Math.hypot(p[0] - a[0], p[1] - a[1]);
	}
	const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
	return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function minStrokeDistance(a: Point[], b: Point[]): number {
	let best = Infinity;
	for (const pa of a) {
		if (b.length === 1) {
			const d = Math.hypot(pa[0] - b[0][0], pa[1] - b[0][1]);
			if (d < best) best = d;
			continue;
		}
		for (let j = 1; j < b.length; j++) {
			const d = pointToSegmentDist(pa, b[j - 1], b[j]);
			if (d < best) best = d;
		}
	}
	for (const pb of b) {
		if (a.length === 1) continue;
		for (let i = 1; i < a.length; i++) {
			const d = pointToSegmentDist(pb, a[i - 1], a[i]);
			if (d < best) best = d;
		}
	}
	return best;
}

function isHorizontalBarBox(s: Stroke, b: BBox): boolean {
	const straight = pathLength(s.points) / Math.max(Math.hypot(s.points[0][0] - s.points[s.points.length - 1][0], s.points[0][1] - s.points[s.points.length - 1][1]), 1e-3);
	return b.width >= 10 && b.width / Math.max(b.height, 1) >= 2.2 && straight <= 1.35;
}

function isDotStroke(b: BBox, medianDim: number): boolean {
	return b.width <= Math.max(14, 0.34 * medianDim) && b.height <= Math.max(14, 0.34 * medianDim);
}

/**
 * Checks whether a single stroke traces a radical sign (\sqrt): starts on left, dips to bottom-left vertex,
 * rises sharply to top-middle, and ends with a rightward roof bar near the top.
 */
function looksLikeRadical(stroke: Stroke, b: BBox): boolean {
	if (b.width < 20 || b.height < 16 || stroke.points.length < 4) {
		return false;
	}
	const pts = resample(stroke.points, 24);
	const first = pts[0];
	const last = pts[pts.length - 1];
	let bottomIdx = 0;
	let topIdx = 0;
	for (let i = 1; i < pts.length; i++) {
		if (pts[i][1] > pts[bottomIdx][1]) bottomIdx = i;
		if (pts[i][1] < pts[topIdx][1]) topIdx = i;
	}
	const bottom = pts[bottomIdx];
	const top = pts[topIdx];
	return (
		first[0] < b.minX + 0.35 * b.width &&
		bottomIdx > 0 &&
		bottomIdx < pts.length - 2 &&
		bottom[0] < b.minX + 0.55 * b.width &&
		bottom[1] > b.minY + 0.65 * b.height &&
		topIdx > bottomIdx &&
		top[1] < b.minY + 0.32 * b.height &&
		last[0] > b.minX + 0.72 * b.width &&
		last[1] < b.minY + 0.36 * b.height
	);
}

// --- Multi-stroke grouping ---

interface IndexedStroke {
	index: number;
	stroke: Stroke;
	bbox: BBox;
	isHorizBar: boolean;
	isDot: boolean;
	isRadical: boolean;
}

function groupStrokes(rawStrokes: Stroke[]): IndexedStroke[][] {
	if (rawStrokes.length === 0) {
		return [];
	}

	const cleaned = rawStrokes.map((s) => ({
		points: cleanPoints(s.points),
		width: s.width,
	}));
	const boxes = cleaned.map((s) => computeBBox([s]));
	const dims = boxes
		.map((b) => Math.max(b.width, b.height))
		.filter((d) => d > 6)
		.sort((a, b) => a - b);
	const medianDim = dims.length > 0 ? dims[Math.floor(dims.length / 2)] : 40;

	const items: IndexedStroke[] = cleaned.map((stroke, index) => ({
		index,
		stroke,
		bbox: boxes[index],
		isHorizBar: isHorizontalBarBox(stroke, boxes[index]),
		isDot: isDotStroke(boxes[index], medianDim),
		isRadical: looksLikeRadical(stroke, boxes[index]),
	}));

	const parent = items.map((_, i) => i);
	const find = (x: number): number => {
		while (parent[x] !== x) {
			parent[x] = parent[parent[x]];
			x = parent[x];
		}
		return x;
	};
	const unite = (a: number, b: number) => {
		const ra = find(a);
		const rb = find(b);
		if (ra !== rb) parent[rb] = ra;
	};

	const xOverlapRatio = (a: BBox, b: BBox) => {
		const ov = Math.max(0, Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX));
		return ov / Math.max(1, Math.min(a.width, b.width));
	};

	const hasInterveningNonBar = (a: IndexedStroke, b: IndexedStroke) => {
		const minX = Math.min(a.bbox.minX, b.bbox.minX);
		const maxX = Math.max(a.bbox.maxX, b.bbox.maxX);
		const minY = Math.min(a.bbox.minY, b.bbox.minY);
		const maxY = Math.max(a.bbox.maxY, b.bbox.maxY);
		return items.some(
			(o) =>
				o.index !== a.index &&
				o.index !== b.index &&
				!o.isHorizBar &&
				o.bbox.cx >= minX &&
				o.bbox.cx <= maxX &&
				o.bbox.cy >= minY &&
				o.bbox.cy <= maxY
		);
	};

	// Pass 1: Physically intersecting or closely touching strokes (excluding radicals & wide fraction bars).
	for (let i = 0; i < items.length; i++) {
		for (let j = i + 1; j < items.length; j++) {
			const a = items[i];
			const b = items[j];
			if (a.isRadical || b.isRadical) {
				continue;
			}
			const pairMax = Math.max(a.bbox.width, a.bbox.height, b.bbox.width, b.bbox.height);
			if (strokesIntersect(a.stroke.points, b.stroke.points)) {
				unite(i, j);
				continue;
			}
			// Touching strokes (e.g., 4, 5, 7, A, E, F, H, K, T, \pi, \to, \theta)
			const touchDist = minStrokeDistance(a.stroke.points, b.stroke.points);
			const minOtherDim = Math.min(
				Math.max(a.bbox.width, a.bbox.height),
				Math.max(b.bbox.width, b.bbox.height)
			);
			const isFractionBarWithNeighbor =
				(a.isHorizBar || b.isHorizBar) &&
				Math.max(a.bbox.width, b.bbox.width) > 1.8 * minOtherDim &&
				Math.abs(a.bbox.cy - b.bbox.cy) > 0.25 * pairMax;
			if (!isFractionBarWithNeighbor && !a.isDot && !b.isDot && touchDist <= Math.max(6, 0.1 * pairMax)) {
				unite(i, j);
			}
		}
	}

	// Pass 2: Known non-intersecting multi-stroke pairs (=, \le, \ge, \pm, \div, i, j, \pi, \approx, \to).
	for (let i = 0; i < items.length; i++) {
		for (let j = i + 1; j < items.length; j++) {
			const a = items[i];
			const b = items[j];
			if (a.isRadical || b.isRadical) {
				continue;
			}

			// Stacked equal bars: `=`
			if (a.isHorizBar && b.isHorizBar) {
				const widthRatio = Math.min(a.bbox.width, b.bbox.width) / Math.max(1, Math.max(a.bbox.width, b.bbox.width));
				const vGap = Math.abs(a.bbox.cy - b.bbox.cy);
				const maxW = Math.max(a.bbox.width, b.bbox.width);
				if (widthRatio >= 0.45 && xOverlapRatio(a.bbox, b.bbox) >= 0.45 && vGap <= 0.85 * maxW && !hasInterveningNonBar(a, b)) {
					unite(i, j);
				}
				continue;
			}

			// Dot above vertical stem (`i`, `j`) or exclamation `!`
			if ((a.isDot && !b.isDot) || (b.isDot && !a.isDot)) {
				const dot = a.isDot ? a : b;
				const body = a.isDot ? b : a;
				const horizAligned =
					dot.bbox.cx >= body.bbox.minX - Math.max(12, 0.45 * medianDim) &&
					dot.bbox.cx <= body.bbox.maxX + Math.max(12, 0.45 * medianDim);
				const vGap = body.bbox.minY - dot.bbox.maxY;
				const bodyIsTall = body.bbox.height > Math.max(14, 1.3 * body.bbox.width);
				if (horizAligned && bodyIsTall && vGap >= -4 && vGap <= Math.max(24, 0.7 * body.bbox.height)) {
					unite(i, j);
				}
				// `\div` dots above/below a horizontal bar
				if (body.isHorizBar) {
					const centered = Math.abs(dot.bbox.cx - body.bbox.cx) <= 0.35 * body.bbox.width;
					const dY = Math.abs(dot.bbox.cy - body.bbox.cy);
					if (centered && dY <= 0.75 * body.bbox.width) {
						unite(i, j);
					}
				}
				continue;
			}

			// `<` or `>` or `+` above horizontal bar (`\le`, `\ge`, `\pm`)
			if ((a.isHorizBar && !b.isHorizBar) || (b.isHorizBar && !a.isHorizBar)) {
				const bar = a.isHorizBar ? a : b;
				const top = a.isHorizBar ? b : a;
				if (
					bar.bbox.minY >= top.bbox.maxY - 0.15 * top.bbox.height &&
					bar.bbox.minY - top.bbox.maxY <= Math.max(14, 0.45 * top.bbox.height) &&
					xOverlapRatio(bar.bbox, top.bbox) >= 0.45 &&
					Math.min(bar.bbox.width, top.bbox.width) / Math.max(1, Math.max(bar.bbox.width, top.bbox.width)) >= 0.45
				) {
					unite(i, j);
				}
			}
		}
	}

	// Pass 3: Merge 2-stroke `\sqrt` (V-check whose top-right endpoint meets left start of top bar).
	for (let i = 0; i < items.length; i++) {
		const bar = items[i];
		if (!bar.isHorizBar) continue;
		for (let j = 0; j < items.length; j++) {
			if (i === j) continue;
			const v = items[j];
			if (v.isHorizBar || v.isDot || v.isRadical || v.bbox.height < 14) continue;
			const vEnd = v.stroke.points[v.stroke.points.length - 1];
			const barStart = bar.stroke.points[0];
			const barLeft = bar.bbox.minX < barStart[0] ? bar.stroke.points[bar.stroke.points.length - 1] : barStart;
			const dist = Math.hypot(vEnd[0] - barLeft[0], vEnd[1] - barLeft[1]);
			if (dist <= Math.max(14, 0.25 * v.bbox.height) && bar.bbox.cy <= v.bbox.minY + 0.25 * v.bbox.height) {
				unite(i, j);
			}
		}
	}

	const groupsMap = new Map<number, IndexedStroke[]>();
	for (let i = 0; i < items.length; i++) {
		const root = find(i);
		const arr = groupsMap.get(root) ?? [];
		arr.push(items[i]);
		groupsMap.set(root, arr);
	}

	// Return groups sorted by stroke order.
	return Array.from(groupsMap.values());
}

// --- Scoring & Classification ---

interface CompiledTemplate {
	template: SymbolTemplate;
	uniform: Point[][];
	stretched: Point[][];
}

const COMPILED_TEMPLATES: CompiledTemplate[] = SYMBOL_TEMPLATES.map((template) => {
	const norm = normalizeStrokes(template.strokes);
	return { template, uniform: norm.uniform, stretched: norm.stretched };
});

function strokePairDistance(a: Point[], b: Point[], allowReverse: boolean): number {
	let fwd = 0;
	for (let i = 0; i < a.length; i++) {
		fwd += Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]);
	}
	fwd /= a.length;
	if (!allowReverse) {
		return fwd;
	}
	let rev = 0;
	for (let i = 0; i < a.length; i++) {
		const bi = b[a.length - 1 - i];
		rev += Math.hypot(a[i][0] - bi[0], a[i][1] - bi[1]);
	}
	rev /= a.length;
	return Math.min(fwd, rev + 0.04);
}

function permutations(n: number): number[][] {
	if (n === 1) return [[0]];
	if (n === 2) return [[0, 1], [1, 0]];
	if (n === 3) {
		return [
			[0, 1, 2],
			[0, 2, 1],
			[1, 0, 2],
			[1, 2, 0],
			[2, 0, 1],
			[2, 1, 0],
		];
	}
	return [Array.from({ length: n }, (_, i) => i)];
}

function pointCloudDistance(aStrokes: Point[][], bStrokes: Point[][]): number {
	const ptsA = aStrokes.flat();
	const ptsB = bStrokes.flat();
	let sumA = 0;
	for (const pa of ptsA) {
		let best = Infinity;
		for (const pb of ptsB) {
			const d = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
			if (d < best) best = d;
		}
		sumA += best;
	}
	let sumB = 0;
	for (const pb of ptsB) {
		let best = Infinity;
		for (const pa of ptsA) {
			const d = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
			if (d < best) best = d;
		}
		sumB += best;
	}
	return (sumA / Math.max(1, ptsA.length) + sumB / Math.max(1, ptsB.length)) / 2;
}

function aspectPenalty(aspect: number, minAspect: number, maxAspect: number): number {
	if (aspect < minAspect) {
		return Math.min(0.8, (minAspect - aspect) / Math.max(0.2, minAspect)) * 0.45;
	}
	if (aspect > maxAspect) {
		return Math.min(0.8, (aspect - maxAspect) / Math.max(0.5, maxAspect)) * 0.45;
	}
	return 0;
}

function geometricAdjustments(
	latex: string,
	group: IndexedStroke[],
	bbox: BBox
): number {
	const aspect = bbox.width / Math.max(1, bbox.height);
	const single = group.length === 1;
	const s = group[0]?.stroke.points ?? [];
	let adj = 0;

	if (single && s.length >= 2) {
		const first = s[0];
		const last = s[s.length - 1];
		const totalLen = pathLength(s);
		const endDist = Math.hypot(last[0] - first[0], last[1] - first[1]);
		const straightness = totalLen / Math.max(1e-3, endDist);
		const closed = endDist < 0.25 * totalLen && totalLen > 12;

		// Horizontal line -> `-`
		if (aspect >= 2.2 && straightness <= 1.35) {
			if (latex === "-") adj -= 0.18;
		}

		// Normalized shape checks
		const ptsNorm = s.map(([x, y]): Point => [
			(x - bbox.minX) / Math.max(1, bbox.width),
			(y - bbox.minY) / Math.max(1, bbox.height),
		]);
		const endAvgX = (ptsNorm[0][0] + ptsNorm[ptsNorm.length - 1][0]) / 2;
		let midMinX = 1;
		let midMaxX = 0;
		let botMinX = 1;
		for (const [nx, ny] of ptsNorm) {
			if (ny >= 0.32 && ny <= 0.68) {
				if (nx < midMinX) midMinX = nx;
				if (nx > midMaxX) midMaxX = nx;
			}
			if (ny >= 0.65 && nx < botMinX) botMinX = nx;
		}
		const isLeftParen = bbox.width >= 4 && endAvgX > 0.65 && midMinX < 0.35 && aspect <= 0.65;
		const isRightParen = bbox.width >= 4 && endAvgX < 0.35 && midMaxX > 0.65 && aspect <= 0.65;
		const isParenCurve = isLeftParen || isRightParen;

		if (isLeftParen && latex === "(") adj -= 0.12;
		if (isRightParen && latex === ")") adj -= 0.12;
		if (isParenCurve && (latex === "1" || latex === "|")) adj += 0.25;

		// Vertical straight line -> `1` or `|` (not curved parentheses or S-curved `\int`)
		const oppositeHooks =
			aspect <= 0.5 &&
			straightness <= 1.65 &&
			first[0] > bbox.cx + 0.1 * bbox.width &&
			last[0] < bbox.cx - 0.1 * bbox.width &&
			first[1] < bbox.minY + 0.25 * bbox.height &&
			last[1] > bbox.maxY - 0.25 * bbox.height;
		if (aspect <= 0.42 && straightness <= 1.25 && !oppositeHooks && !isParenCurve) {
			if (latex === "1" || latex === "|") adj -= 0.1;
			if (latex === "(" || latex === ")" || latex === "c") adj += 0.14;
		}
		if (oppositeHooks && latex === "\\int") {
			adj -= 0.14;
		}

		// Middle inward cusp (`3` vs `]` / `)`)
		if (midMinX < 0.48 && aspect >= 0.35 && aspect <= 1.15) {
			if (latex === "3") adj -= 0.08;
			if (latex === "]" || latex === ")") adj += 0.14;
		}

		// `a` fills lower-left bowl (`botMinX < 0.35`), whereas `q` / `9` stay narrow on bottom-right
		if (botMinX < 0.35 && latex === "q") adj += 0.14;
		if (botMinX < 0.35 && latex === "a") adj -= 0.06;

		// `5` starts with a flat top bar from top-right to top-left without rising into a rounded dome like `s`
		const hasFlatFiveTop =
			ptsNorm.length >= 3 &&
			ptsNorm[0][0] > 0.65 &&
			ptsNorm[0][1] <= 0.14 &&
			ptsNorm[1][0] < 0.42 &&
			Math.abs(ptsNorm[1][1] - ptsNorm[0][1]) <= 0.08;
		if (hasFlatFiveTop) {
			if (latex === "5") adj -= 0.1;
			if (latex === "s") adj += 0.12;
		}

		// Closed loop vs open arc (`0` vs `c` / `(` / `)`)
		if (closed) {
			if (latex === "0" || latex === "8" || latex === "\\infty" || latex === "\\Delta" || latex === "\\nabla") {
				adj -= 0.06;
			}
			if (latex === "c" || latex === "(" || latex === ")") {
				adj += 0.25;
			}
		} else if (endDist > 0.35 * totalLen) {
			if (latex === "0") adj += 0.18;
		}

		// Radical explicit boost when radical test passes
		if (group[0].isRadical) {
			if (latex === "\\sqrt") adj -= 0.2;
		} else if (latex === "\\sqrt") {
			adj += 0.22;
		}

		// Dot
		if (group[0].isDot && totalLen <= 20) {
			if (latex === ".") adj -= 0.25;
		}
	}

	// Crossing 2-stroke `+` vs `x` / `\times`
	if (group.length === 2) {
		const angles = group.map((g) => {
			const pts = g.stroke.points;
			const dx = Math.abs(pts[pts.length - 1][0] - pts[0][0]);
			const dy = Math.abs(pts[pts.length - 1][1] - pts[0][1]);
			return Math.atan2(dy, dx) * (180 / Math.PI); // 0 = horiz, 90 = vert, 45 = diagonal
		});
		const isOrtho =
			(angles[0] <= 24 && angles[1] >= 66) || (angles[1] <= 24 && angles[0] >= 66);
		const isDiag = angles[0] >= 25 && angles[0] <= 68 && angles[1] >= 25 && angles[1] <= 68;
		if (isOrtho && latex === "+") adj -= 0.14;
		if (isOrtho && (latex === "x" || latex === "\\times")) adj += 0.16;
		if (isDiag && (latex === "x" || latex === "\\times")) adj -= 0.1;
		if (isDiag && latex === "+") adj += 0.18;

		// Dotted stems (`i`, `j`): one tiny dot above a vertical stem should never score as `1`
		const hasDotAndStem = (group[0].isDot && !group[1].isDot) || (group[1].isDot && !group[0].isDot);
		if (hasDotAndStem) {
			if (latex === "i" || latex === "j") adj -= 0.12;
			if (latex === "1" || latex === "|") adj += 0.25;
		}
	}

	return adj;
}

function classifyGroup(group: IndexedStroke[], tokenId: string): RecognizedToken {
	const strokes = group.map((g) => g.stroke);
	const bbox = computeBBox(strokes);
	const norm = normalizeStrokes(strokes.map((s) => s.points));
	const bestByLatex = new Map<string, SymbolCandidate>();

	for (const compiled of COMPILED_TEMPLATES) {
		const { template } = compiled;
		let shapeDist: number;

		if (norm.uniform.length === compiled.uniform.length && norm.uniform.length <= 3) {
			let minUniform = Infinity;
			let minStretched = Infinity;
			for (const perm of permutations(norm.uniform.length)) {
				let sumU = 0;
				let sumS = 0;
				for (let k = 0; k < perm.length; k++) {
					sumU += strokePairDistance(
						norm.uniform[k],
						compiled.uniform[perm[k]],
						!template.directional
					);
					sumS += strokePairDistance(
						norm.stretched[k],
						compiled.stretched[perm[k]],
						!template.directional
					);
				}
				sumU /= perm.length;
				sumS /= perm.length;
				if (sumU < minUniform) minUniform = sumU;
				if (sumS < minStretched) minStretched = sumS;
			}
			shapeDist = 0.78 * minUniform + 0.22 * minStretched;
		} else {
			// Point-cloud fallback when stroke counts differ (e.g., user drew a 2-stroke glyph in 1 or 3 strokes).
			shapeDist = pointCloudDistance(norm.uniform, compiled.uniform) + 0.12;
		}

		const pen = aspectPenalty(norm.aspect, template.minAspect, template.maxAspect);
		const geom = geometricAdjustments(template.latex, group, bbox);
		const prior = template.prior ?? 0;
		const dist = Math.max(0.001, shapeDist + pen + geom - prior);
		const score = 1 / (1 + dist * 4);

		const existing = bestByLatex.get(template.latex);
		if (!existing || score > existing.score) {
			bestByLatex.set(template.latex, {
				latex: template.latex,
				score,
				kind: template.kind,
			});
		}
	}

	const candidates = Array.from(bestByLatex.values())
		.sort((a, b) => b.score - a.score)
		.slice(0, 6);

	const top = candidates[0] ?? { latex: "?", score: 0, kind: "letter" as const };
	return {
		id: tokenId,
		latex: top.latex,
		bbox,
		strokeIndices: group.map((g) => g.index),
		candidates,
		isHorizontalBar:
			group.length === 1 && group[0].isHorizBar && (top.latex === "-" || top.latex === "_"),
		isRadical: top.latex === "\\sqrt",
		isBigOp: top.kind === "bigop",
		kind: top.kind,
	};
}

// --- 2D Spatial Math Expression Parser ---

const NON_SCRIPT_BASE_KINDS = new Set<SymbolKind>(["operator", "relation", "open", "punctuation", "bar"]);

function canTakeScript(token: RecognizedToken): boolean {
	if (token.isHorizontalBar || token.isRadical) {
		return false;
	}
	return !NON_SCRIPT_BASE_KINDS.has(token.kind) || token.latex === ")";
}

function isBinaryOperatorOrRelation(token: RecognizedToken): boolean {
	return (
		token.kind === "operator" ||
		token.kind === "relation" ||
		token.kind === "bar" ||
		token.latex === "+" ||
		token.latex === "-" ||
		token.latex === "="
	);
}

function wrapArg(inner: string): string {
	const trimmed = inner.trim();
	return `{${trimmed}}`;
}

function applyFunctionLigatures(seq: string): string {
	return seq
		.replace(/\b(sin|cos|tan|cot|sec|csc|log|ln|exp|lim|max|min|det)\b/g, "\\$1");
}

function refineContextTokens(tokens: RecognizedToken[]): void {
	const sorted = [...tokens].sort((a, b) => a.bbox.minX - b.bbox.minX);
	for (let i = 0; i < sorted.length; i++) {
		const curr = sorted[i];
		const prev = sorted[i - 1];
		const next = sorted[i + 1];

		const nearDigit =
			(prev && prev.kind === "digit") || (next && next.kind === "digit");
		const betweenDigits =
			prev && next && (prev.kind === "digit" || prev.latex === ")") && (next.kind === "digit" || next.latex === "(");

		// Promote `\times` over `x` when strictly between two numbers like `2 \times 3`
		if (curr.latex === "x" && betweenDigits) {
			const timesCand = curr.candidates.find((c) => c.latex === "\\times");
			if (timesCand && timesCand.score >= curr.candidates[0].score * 0.85) {
				curr.latex = "\\times";
				curr.kind = "operator";
			}
		}

		// Disambiguate `2` vs `z`, `5` vs `s`, `9` vs `g` near digits
		if (nearDigit && (curr.latex === "z" || curr.latex === "s" || curr.latex === "g")) {
			const altMap: Record<string, string> = { z: "2", s: "5", g: "9" };
			const alt = curr.candidates.find((c) => c.latex === altMap[curr.latex]);
			if (alt && alt.score >= curr.candidates[0].score * 0.78) {
				curr.latex = alt.latex;
				curr.kind = "digit";
			}
		}
	}
}

function parseLayout(tokens: RecognizedToken[], medianHeight: number): string {
	if (tokens.length === 0) {
		return "";
	}

	let pool = [...tokens];

	// 1) Radicals (`\sqrt`): consume tokens under the roof (+ optional index).
	while (true) {
		const radIdx = pool.findIndex((t) => t.isRadical);
		if (radIdx < 0) {
			break;
		}
		const rad = pool[radIdx];
		const inner: RecognizedToken[] = [];
		const indexTokens: RecognizedToken[] = [];
		const remaining: RecognizedToken[] = [];

		for (let i = 0; i < pool.length; i++) {
			if (i === radIdx) continue;
			const t = pool[i];
			const inX = t.bbox.cx >= rad.bbox.minX + 0.14 * rad.bbox.width && t.bbox.cx <= rad.bbox.maxX + Math.max(12, 0.25 * medianHeight);
			const inY = t.bbox.cy >= rad.bbox.minY + 0.04 * rad.bbox.height && t.bbox.cy <= rad.bbox.maxY + 0.25 * rad.bbox.height;
			const isIndex =
				t.bbox.cx >= rad.bbox.minX - 0.1 * rad.bbox.width &&
				t.bbox.cx < rad.bbox.minX + 0.34 * rad.bbox.width &&
				t.bbox.cy >= rad.bbox.minY - 0.15 * rad.bbox.height &&
				t.bbox.cy < rad.bbox.minY + 0.52 * rad.bbox.height &&
				t.bbox.height <= rad.bbox.height * 0.58;

			if (isIndex) {
				indexTokens.push(t);
			} else if (inX && inY) {
				inner.push(t);
			} else {
				remaining.push(t);
			}
		}

		if (inner.length === 0 && indexTokens.length === 0) {
			// Standalone radical symbol with nothing inside
			rad.isRadical = false;
			continue;
		}

		const bodyLatex = parseLayout(inner, medianHeight);
		const idxLatex = indexTokens.length > 0 ? `[${parseLayout(indexTokens, medianHeight)}]` : "";
		const compoundBox = unionBBox([rad.bbox, ...inner.map((t) => t.bbox), ...indexTokens.map((t) => t.bbox)]);
		remaining.push({
			id: `rad-${rad.id}`,
			latex: `\\sqrt${idxLatex}${wrapArg(bodyLatex || "\\square")}`,
			bbox: compoundBox,
			strokeIndices: rad.strokeIndices,
			candidates: rad.candidates,
			isHorizontalBar: false,
			isRadical: false,
			isBigOp: false,
			kind: "letter",
		});
		pool = remaining;
	}

	// 2) Fractions (`\frac{num}{den}`): process widest horizontal bars first.
	while (true) {
		const bars = pool
			.filter((t) => t.isHorizontalBar)
			.sort((a, b) => b.bbox.width - a.bbox.width);

		let merged = false;
		for (const bar of bars) {
			const tolX = Math.max(12, 0.28 * medianHeight);
			const maxVert = Math.max(bar.bbox.width * 1.4, medianHeight * 2.8);
			const above: RecognizedToken[] = [];
			const below: RecognizedToken[] = [];
			const rest: RecognizedToken[] = [];

			for (const t of pool) {
				if (t === bar) continue;
				const inX = t.bbox.cx >= bar.bbox.minX - tolX && t.bbox.cx <= bar.bbox.maxX + tolX;
				if (!inX) {
					rest.push(t);
					continue;
				}
				if (t.bbox.cy < bar.bbox.cy && bar.bbox.cy - t.bbox.cy <= maxVert && t.bbox.maxY <= bar.bbox.maxY + 0.35 * medianHeight) {
					above.push(t);
				} else if (t.bbox.cy > bar.bbox.cy && t.bbox.cy - bar.bbox.cy <= maxVert && t.bbox.minY >= bar.bbox.minY - 0.35 * medianHeight) {
					below.push(t);
				} else {
					rest.push(t);
				}
			}

			if (above.length > 0 && below.length > 0) {
				const numLatex = parseLayout(above, medianHeight);
				const denLatex = parseLayout(below, medianHeight);
				const compoundBox = unionBBox([bar.bbox, ...above.map((t) => t.bbox), ...below.map((t) => t.bbox)]);
				rest.push({
					id: `frac-${bar.id}`,
					latex: `\\frac${wrapArg(numLatex)}${wrapArg(denLatex)}`,
					bbox: compoundBox,
					strokeIndices: bar.strokeIndices,
					candidates: bar.candidates,
					isHorizontalBar: false,
					isRadical: false,
					isBigOp: false,
					kind: "letter",
				});
				pool = rest;
				merged = true;
				break;
			}
		}
		if (!merged) {
			break;
		}
	}

	// 3) Big operators (\sum, \int) with limits directly above / below.
	while (true) {
		const opIdx = pool.findIndex((t) => t.isBigOp);
		if (opIdx < 0) {
			break;
		}
		const op = pool[opIdx];
		const upper: RecognizedToken[] = [];
		const lower: RecognizedToken[] = [];
		const rest: RecognizedToken[] = [];

		for (let i = 0; i < pool.length; i++) {
			if (i === opIdx) continue;
			const t = pool[i];
			const xMargin = op.latex === "\\int" ? op.bbox.width * 1.15 : op.bbox.width * 0.55;
			const inX = t.bbox.cx >= op.bbox.minX - xMargin && t.bbox.cx <= op.bbox.maxX + xMargin;
			const isAbove =
				inX &&
				(t.bbox.maxY <= op.bbox.minY + 0.35 * op.bbox.height || t.bbox.cy <= op.bbox.minY + 0.2 * op.bbox.height) &&
				op.bbox.minY - t.bbox.maxY <= op.bbox.height * 0.9;
			const isBelow =
				inX &&
				(t.bbox.minY >= op.bbox.maxY - 0.35 * op.bbox.height || t.bbox.cy >= op.bbox.maxY - 0.2 * op.bbox.height) &&
				t.bbox.minY - op.bbox.maxY <= op.bbox.height * 0.9;
			if (isAbove) {
				upper.push(t);
			} else if (isBelow) {
				lower.push(t);
			} else {
				rest.push(t);
			}
		}

		if (upper.length === 0 && lower.length === 0) {
			op.isBigOp = false;
			continue;
		}

		let combined = op.latex;
		if (lower.length > 0) {
			combined += `_${wrapArg(parseLayout(lower, medianHeight))}`;
		}
		if (upper.length > 0) {
			combined += `^${wrapArg(parseLayout(upper, medianHeight))}`;
		}
		const compoundBox = unionBBox([op.bbox, ...upper.map((t) => t.bbox), ...lower.map((t) => t.bbox)]);
		rest.push({
			id: `op-${op.id}`,
			latex: combined,
			bbox: compoundBox,
			strokeIndices: op.strokeIndices,
			candidates: op.candidates,
			isHorizontalBar: false,
			isRadical: false,
			isBigOp: false,
			kind: "letter",
		});
		pool = rest;
	}

	// 4) Left-to-right baseline sequence with recursive superscript / subscript grouping.
	pool.sort((a, b) => a.bbox.minX - b.bbox.minX || a.bbox.cx - b.bbox.cx);

	let output = "";
	let refBox: BBox | null = null;
	let lastToken: RecognizedToken | null = null;
	let lastWasUnary = false;

	for (let i = 0; i < pool.length; ) {
		const curr = pool[i];

		if (lastToken && canTakeScript(lastToken) && refBox) {
			const isPunctuation = curr.latex === "." || curr.latex === ",";
			const baseMinY = refBox.minY;
			const baseMaxY = refBox.maxY;
			const baseH = Math.max(refBox.height, medianHeight * 0.65);
			const baseMid = (baseMinY + baseMaxY) / 2;

			// Superscript check
			const startsSuper =
				!isPunctuation &&
				curr.bbox.cy < baseMinY + 0.34 * baseH &&
				curr.bbox.maxY < baseMid + 0.16 * baseH &&
				(curr.bbox.height < baseH * 0.85 || curr.bbox.maxY < baseMinY + 0.45 * baseH);

			if (startsSuper) {
				const superGroup: RecognizedToken[] = [curr];
				let j = i + 1;
				while (j < pool.length) {
					const next = pool[j];
					const opOnMidline = isBinaryOperatorOrRelation(next) && next.bbox.cy >= baseMinY + 0.42 * baseH;
					const staysHigh = !opOnMidline && next.bbox.cy < baseMid - 0.1 * baseH && next.bbox.maxY < baseMid + 0.25 * baseH;
					if (!staysHigh) break;
					superGroup.push(next);
					j++;
				}
				output += `^${wrapArg(parseLayout(superGroup, medianHeight))}`;
				i = j;
				continue;
			}

			// Subscript check
			const startsSub =
				!isPunctuation &&
				curr.bbox.minY > baseMid - 0.05 * baseH &&
				curr.bbox.cy > baseMaxY - 0.32 * baseH &&
				(curr.bbox.height < baseH * 0.85 || curr.bbox.minY > baseMinY + 0.45 * baseH);

			if (startsSub) {
				const subGroup: RecognizedToken[] = [curr];
				let j = i + 1;
				while (j < pool.length) {
					const next = pool[j];
					const opOnMidline = isBinaryOperatorOrRelation(next) && next.bbox.cy <= baseMaxY - 0.42 * baseH;
					const staysLow = !opOnMidline && next.bbox.cy > baseMid + 0.1 * baseH && next.bbox.minY > baseMid - 0.2 * baseH;
					if (!staysLow) break;
					subGroup.push(next);
					j++;
				}
				output += `_${wrapArg(parseLayout(subGroup, medianHeight))}`;
				i = j;
				continue;
			}
		}

		// Normal baseline token
		const isCurrOp = isBinaryOperatorOrRelation(curr);
		const isUnaryNow =
			isCurrOp &&
			(curr.latex === "-" || curr.latex === "+" || curr.latex === "\\pm") &&
			(lastToken === null || isBinaryOperatorOrRelation(lastToken) || lastToken.kind === "open");

		if (output.length > 0) {
			const needsSpace =
				(output.endsWith("}") || /\\[a-zA-Z]+$/.test(output)) &&
				/^[a-zA-Z0-9]/.test(curr.latex);
			const opSpacing =
				isCurrOp || (lastToken !== null && isBinaryOperatorOrRelation(lastToken) && !lastWasUnary);
			if (opSpacing || needsSpace) {
				output += " ";
			}
		}
		output += curr.latex;
		lastToken = curr;
		lastWasUnary = isUnaryNow;

		// Keep baseline reference anchored to regular-sized tokens, not short operators (`-`, `=`, `.`)
		if (!isBinaryOperatorOrRelation(curr) && curr.kind !== "punctuation") {
			refBox = curr.bbox;
		}
		i++;
	}

	return applyFunctionLigatures(output.trim());
}

/**
 * Recognizes handwritten math strokes completely locally and returns LaTeX + candidate tokens.
 */
export function recognizeStrokes(strokes: Stroke[]): RecognitionResult {
	if (strokes.length === 0) {
		return { latex: "", tokens: [] };
	}

	const groups = groupStrokes(strokes);
	const tokens = groups.map((g, idx) => classifyGroup(g, `tok-${idx}`));

	refineContextTokens(tokens);

	const heights = tokens
		.filter((t) => !t.isHorizontalBar && t.kind !== "punctuation")
		.map((t) => t.bbox.height)
		.sort((a, b) => a - b);
	const medianHeight = heights.length > 0 ? heights[Math.floor(heights.length / 2)] : 40;

	const latex = parseLayout(tokens, medianHeight);
	return { latex, tokens };
}

/**
 * Rebuilds the full LaTeX expression after the user picks an alternative candidate for a token.
 */
export function rebuildLatexFromTokens(tokens: RecognizedToken[]): string {
	const cloned = tokens.map((t) => ({
		...t,
		isHorizontalBar: t.latex === "-" && t.bbox.width / Math.max(1, t.bbox.height) >= 2.2,
		isRadical: t.latex === "\\sqrt",
		isBigOp: t.latex === "\\sum" || t.latex === "\\int",
	}));
	const heights = cloned
		.filter((t) => !t.isHorizontalBar && t.kind !== "punctuation")
		.map((t) => t.bbox.height)
		.sort((a, b) => a - b);
	const medianHeight = heights.length > 0 ? heights[Math.floor(heights.length / 2)] : 40;
	return parseLayout(cloned, medianHeight);
}
