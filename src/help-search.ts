export interface HelpTopic {
	id: string;
	kind: "topic" | "key" | "shortcut";
	title: string;
	answer: string;
	keys?: string[];
	macKeys?: string[];
	typed?: string[];
	latex?: string;
	keywords?: string;
	action?: string;
	actionText?: string;
	basic?: boolean;
}

const STOP_WORDS = new Set(
	"a an the to of in on at by with and or is are be it its this that i me my you your we our can could do does did how what which where when why way get put make use using want need type typing write writing insert add create".split(
		" "
	)
);

const SYNONYMS: Record<string, string[]> = {
	power: ["superscript", "exponent"],
	exponent: ["superscript", "power"],
	squar: ["power", "superscript", "sqrt"],
	index: ["subscript"],
	divid: ["fraction"],
	division: ["fraction"],
	over: ["fraction"],
	root: ["sqrt", "radical"],
	radical: ["sqrt", "root"],
	integrat: ["integral"],
	summation: ["sum"],
	sigma: ["sum"],
	equation: ["formula"],
	formula: ["equation"],
	matric: ["matrix"],
	table: ["matrix", "array"],
	keyboard: ["virtual", "keys"],
	shortcut: ["keybinding", "shorthand"],
	handwrit: ["draw", "sketch"],
	handwriting: ["draw", "sketch"],
	sketch: ["draw"],
	latex: ["code", "raw"],
	infinite: ["infinity"],
	unequal: ["not", "equal"],
	piecewis: ["cases"],
};

function stem(word: string): string {
	if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
	if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
	if (word.length > 4 && (/(s|x|z|ch|sh)es$/.test(word) || word.endsWith("ed"))) return word.slice(0, -2);
	if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
	return word;
}

function tokenize(text: string): string[] {
	return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(stem);
}

function editDistanceAtMost(a: string, b: string, max: number): boolean {
	if (Math.abs(a.length - b.length) > max) return false;
	let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const curr = [i];
		let best = i;
		for (let j = 1; j <= b.length; j++) {
			curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
			if (curr[j] < best) best = curr[j];
		}
		if (best > max) return false;
		prev = curr;
	}
	return prev[b.length] <= max;
}

interface IndexedDoc {
	topic: HelpTopic;
	terms: Map<string, number>;
	length: number;
	typed: Set<string>;
	titleLower: string;
}

export class OfflineHelpIndex {
	private readonly docs: IndexedDoc[];
	private readonly df = new Map<string, number>();
	private readonly avgLen: number;
	private readonly vocab: string[];

	constructor(topics: HelpTopic[]) {
		this.docs = topics.map((topic) => {
			const terms = new Map<string, number>();
			const add = (txt: string | undefined, w: number) => {
				for (const tok of tokenize(txt ?? "")) {
					terms.set(tok, (terms.get(tok) ?? 0) + w);
				}
			};
			add(topic.title, 3);
			add(topic.keywords, 2);
			add((topic.typed ?? []).join(" "), 2);
			add(topic.answer, 1);

			let length = 0;
			terms.forEach((w) => (length += w));
			const typed = new Set((topic.typed ?? []).concat(topic.keys ?? []).map((t) => t.toLowerCase()));
			return { topic, terms, length, typed, titleLower: topic.title.toLowerCase() };
		});

		let total = 0;
		for (const doc of this.docs) {
			total += doc.length;
			doc.terms.forEach((_, term) => this.df.set(term, (this.df.get(term) ?? 0) + 1));
		}
		this.avgLen = total / Math.max(1, this.docs.length);
		this.vocab = [...this.df.keys()];
	}

	basics(): HelpTopic[] {
		return this.docs.filter((d) => d.topic.basic).map((d) => d.topic);
	}

	search(query: string, limit = 8): HelpTopic[] {
		const raw = query.trim().toLowerCase();
		if (!raw) return [];

		const queryWords = tokenize(raw);
		const content = queryWords.filter((w) => !STOP_WORDS.has(w) && (w.length > 1 || queryWords.length === 1));
		const terms = new Map<string, number>();
		const want = (t: string, w: number) => terms.set(t, Math.max(terms.get(t) ?? 0, w));

		const activeWords = content.length > 0 ? content : queryWords;
		for (const [i, word] of activeWords.entries()) {
			const isLast = i === activeWords.length - 1 && !/\s$/.test(query);
			if (this.df.has(word)) {
				want(word, 1);
			} else {
				for (const term of this.vocab) {
					if (isLast && word.length >= 2 && term.startsWith(word)) {
						want(term, 0.8);
					} else if (word.length >= 4 && editDistanceAtMost(word, term, word.length >= 8 ? 2 : 1)) {
						want(term, 0.7);
					}
				}
			}
			for (const [prefix, syns] of Object.entries(SYNONYMS)) {
				if (word.startsWith(prefix)) {
					for (const syn of syns) want(stem(syn), 0.5);
				}
			}
		}

		const scored: { topic: HelpTopic; score: number }[] = [];
		for (const doc of this.docs) {
			let score = 0;
			let matched = 0;
			terms.forEach((weight, term) => {
				const tf = doc.terms.get(term);
				if (!tf) return;
				matched++;
				const df = this.df.get(term) ?? 0;
				const idf = Math.log(1 + (this.docs.length - df + 0.5) / (df + 0.5));
				score += weight * idf * ((tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * doc.length) / this.avgLen)));
			});
			if (doc.typed.has(raw)) {
				score += 5;
			}
			if (!score) continue;
			if (terms.size > 1) {
				score *= 0.6 + (0.4 * matched) / terms.size;
			}
			if (doc.titleLower.includes(raw)) {
				score *= 1.4;
			}
			scored.push({ topic: doc.topic, score });
		}

		scored.sort((a, b) => b.score - a.score);
		return scored.slice(0, limit).map((s) => s.topic);
	}
}
