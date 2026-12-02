import esbuild from "esbuild";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const testFiles = readdirSync("tests")
	.filter((f) => f.endsWith(".test.ts"))
	.map((f) => join("tests", f));

const outDir = mkdtempSync(join(tmpdir(), "mathpad-tests-"));

try {
	await esbuild.build({
		entryPoints: testFiles,
		bundle: true,
		platform: "node",
		format: "esm",
		target: "node20",
		outdir: outDir,
		outExtension: { ".js": ".mjs" },
	});

	const compiled = readdirSync(outDir)
		.filter((f) => f.endsWith(".mjs"))
		.map((f) => join(outDir, f));

	const res = spawnSync(process.execPath, ["--test", ...compiled], {
		stdio: "inherit",
	});
	process.exitCode = res.status ?? 1;
} finally {
	rmSync(outDir, { recursive: true, force: true });
}
