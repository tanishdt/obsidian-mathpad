import rawFormulas from "./data/formulas.json";
import { cleanFormulaQuery, isDirectStatisticsQuery, statisticsMatches, STATISTICS_FORMULAS } from "./statistics-formulas";

export interface FormulaEntry {
	id: string;
	name: string;
	topic: string;
	latex: string;
	description: string;
	keywords?: string;
}

const statisticsIds = new Set(STATISTICS_FORMULAS.map(({ id }) => id));
const FORMULAS: readonly FormulaEntry[] = [
	...(rawFormulas as FormulaEntry[]).filter(({ id }) => !statisticsIds.has(id)),
	...STATISTICS_FORMULAS,
];

export function searchOfflineFormulas(query: string, limit = 15): FormulaEntry[] {
	const clean = cleanFormulaQuery(query).normalize("NFKD").toLowerCase();
	if (!clean) {
		return FORMULAS.slice(0, limit);
	}
	const statsRank = new Map((isDirectStatisticsQuery(query) ? statisticsMatches(query) : []).map(({ id }, index) => [id, index]));
	const terms = clean.replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
	const scored: { entry: FormulaEntry; score: number }[] = [];

	for (const entry of FORMULAS) {
		const name = entry.name.toLowerCase();
		const topic = entry.topic.toLowerCase();
		const desc = entry.description.toLowerCase();
		const latex = entry.latex.toLowerCase();
		const keywords = (entry.keywords ?? "").toLowerCase();
		const haystack = `${name} ${topic} ${desc} ${keywords} ${latex}`;

		const rank = statsRank.get(entry.id);
		if (rank !== undefined) {
			scored.push({ entry, score: 1000 - rank });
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
