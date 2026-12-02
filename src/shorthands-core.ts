export const PRESET_SHORTHANDS = [
	"sq:::\\sqrt{};",
	"fr:::\\frac{#cursor}{};",
	"bb:::\\mathbb{};",
	"bf:::\\mathbf{};",
	"te:::\\text{};",
	"inf:::\\infty;",
	"cd:::\\cdot;",
	"qu:::\\quad;",
	"ti:::\\times;",
	"al:::\\alpha;",
	"be:::\\beta;",
	"ga:::\\gamma;",
	"Ga:::\\Gamma;",
	"de:::\\delta;",
	"De:::\\Delta;",
	"ep:::\\epsilon;",
	"ze:::\\zeta;",
	"et:::\\eta;",
	"th:::\\theta;",
	"Th:::\\Theta;",
	"io:::\\iota;",
	"ka:::\\kappa;",
	"la:::\\lambda;",
	"La:::\\Lambda;",
	"mu:::\\mu;",
	"nu:::\\nu;",
	"xi:::\\xi;",
	"Xi:::\\Xi;",
	"pi:::\\pi;",
	"Pi:::\\Pi;",
	"rh:::\\rho;",
	"si:::\\sigma;",
	"Si:::\\Sigma;",
	"ta:::\\tau;",
	"up:::\\upsilon;",
	"Up:::\\Upsilon;",
	"ph:::\\phi;",
	"Ph:::\\Phi;",
	"ch:::\\chi;",
	"ps:::\\psi;",
	"Ps:::\\Psi;",
	"om:::\\omega;",
	"Om:::\\Omega;",
].join("\n");

/**
 * Parses `key:::snippet;` lines into a shorthand lookup map.
 */
export function parseShorthands(text: string): Map<string, string> {
	const map = new Map<string, string>();
	for (const entry of text.split(/;[ \t]*(?:\r?\n|$)/)) {
		const split = entry.indexOf(":::");
		if (split < 0) {
			continue;
		}
		const key = entry.slice(0, split).trim();
		const snippet = entry.slice(split + 3).trim();
		if (/^[A-Za-z]+$/.test(key) && snippet) {
			map.set(key, snippet);
		}
	}
	return map;
}

export function formatShorthands(shorthands: Map<string, string>): string {
	return Array.from(shorthands, ([key, snippet]) => `${key}:::${snippet};`).join("\n");
}

export function toMathfieldSnippet(snippet: string): string {
	return snippet.replace(/#cursor|#tab/g, "#?").replace(/\{\}/g, "{#?}");
}

export function toSourceSnippet(snippet: string): { text: string; cursor: number } {
	const marker = snippet.search(/#cursor|#tab/);
	const cursorAt = marker >= 0 ? marker : snippet.indexOf("{}") >= 0 ? snippet.indexOf("{}") + 1 : -1;
	const before = snippet.slice(0, Math.max(cursorAt, 0)).replace(/#cursor|#tab/g, "");
	const text = snippet.replace(/#cursor|#tab/g, "");
	return { text, cursor: cursorAt >= 0 ? before.length : text.length };
}
