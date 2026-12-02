import { defineConfig } from "eslint/config";
import obsidianmd from "eslint-plugin-obsidianmd";

export default defineConfig([
	{
		ignores: ["main.js", "node_modules/", "dist/", "*.mjs", "scripts/", "tests/"],
	},
	...obsidianmd.configs.recommended,
	{
		languageOptions: {
			parserOptions: {
				projectService: {
					allowDefaultProject: ["eslint.config.mjs"],
				},
			},
		},
		rules: {
			"obsidianmd/prefer-active-doc": "error",
			"obsidianmd/settings-tab/prefer-setting-definitions": "off",
			"obsidianmd/ui/sentence-case": [
				"error",
				{
					brands: [
						"MathPad",
						"MathLive",
						"MathJax",
						"LaTeX",
						"Obsidian",
						"Live Preview",
						"Markdown",
						"Quick Latex",
						"Latex Suite",
						"GitHub"
					],
					acronyms: ["API", "WYSIWYG"],
				},
			],
		},
	},
]);
