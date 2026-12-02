import esbuild from "esbuild";
import { builtinModules } from "node:module";
import process from "node:process";

const prod = process.argv[2] === "production";

const banner = `/*
MathPad — Visual math editor & local draw-to-LaTeX plugin for Obsidian.
MIT License — Copyright (c) 2026 Tanish
*/
`;

const nodeBuiltins = [...builtinModules, ...builtinModules.map((m) => `node:${m}`)];

const context = await esbuild.context({
	banner: { js: banner },
	entryPoints: ["src/main.ts"],
	bundle: true,
	external: [
		"obsidian",
		"electron",
		"@codemirror/autocomplete",
		"@codemirror/collab",
		"@codemirror/commands",
		"@codemirror/language",
		"@codemirror/lint",
		"@codemirror/search",
		"@codemirror/state",
		"@codemirror/view",
		"@lezer/common",
		"@lezer/highlight",
		"@lezer/lr",
		...nodeBuiltins,
	],
	format: "cjs",
	target: "es2020",
	logLevel: "info",
	sourcemap: prod ? false : "inline",
	treeShaking: true,
	outfile: "main.js",
	minify: prod,
	loader: {
		".woff2": "dataurl",
	},
});

if (prod) {
	await context.rebuild();
	await context.dispose();
} else {
	await context.watch();
}
