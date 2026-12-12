import rawFormulas from "./data/formulas.json";
import { STATISTICS_FORMULAS } from "./statistics-formulas";

export interface FormulaEntry {
	id: string;
	name: string;
	topic: string;
	latex: string;
	description: string;
	keywords?: string;
}

const statisticsIds = new Set(STATISTICS_FORMULAS.map(({ id }) => id));
const shortcuts = new Map(STATISTICS_FORMULAS.flatMap(({ id, command, aliases }) => [command, ...aliases].map((keyword) => [keyword, id] as const)));
const FORMULAS: readonly FormulaEntry[] = [
	...(rawFormulas as FormulaEntry[]).filter(({ id }) => !statisticsIds.has(id)),
	...STATISTICS_FORMULAS,
];

export function searchOfflineFormulas(query: string, limit = 15): FormulaEntry[] {
	const clean = query.trim().toLowerCase();
	if (!clean) {
		return FORMULAS.slice(0, limit);
	}
	const exactStats = shortcuts.get(clean.replace(/^\\/, "").replace(/[\s-]+/g, ""));
	const terms = clean.split(/\s+/).filter(Boolean);
	const scored: { entry: FormulaEntry; score: number }[] = [];

	for (const entry of FORMULAS) {
		const name = entry.name.toLowerCase();
		const topic = entry.topic.toLowerCase();
		const desc = entry.description.toLowerCase();
		const latex = entry.latex.toLowerCase();
		const keywords = (entry.keywords ?? "").toLowerCase();
		const haystack = `${name} ${topic} ${desc} ${keywords} ${latex}`;

		if (entry.id === exactStats) {
			scored.push({ entry, score: 100 });
			continue;
		}
		let score = 0;
		let matches = 0;
		for (const term of terms) {
			if (name.includes(term)) {
				score += name.startsWith(term) ? 10 : 6;
				matches++;
			} else if (topic.includes(term)) {
				score += 4;
				matches++;
			} else if (keywords.includes(term) || desc.includes(term)) {
				score += 3;
				matches++;
			} else if (latex.includes(term)) {
				score += 2;
				matches++;
			} else if (haystack.includes(term)) {
				score += 1;
				matches++;
			}
		}

		if (matches === terms.length && score > 0) {
			if (name === clean) score += 12;
			scored.push({ entry, score });
		}
	}

	scored.sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name));
	return scored.slice(0, limit).map((item) => item.entry);
}
