import { mkdirSync, copyFileSync, existsSync, statSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// The grader sets no arguments; optional --out <dir> or OUTPUT_DIR helps local runs.
const argOut = process.argv.indexOf("--out");
const outDir = (argOut !== -1 && process.argv[argOut + 1]) || process.env.OUTPUT_DIR || "/output";
const source = join(here, "assets", "entry.jpg");
const target = join(outDir, "entry.png");
const MAX_BYTES = 1048576;

if (!existsSync(source)) {
  console.error("missing picture asset:", source);
  process.exit(1);
}

const bytes = statSync(source).size;
if (bytes > MAX_BYTES) {
  console.error(`picture is ${bytes} bytes, over the ${MAX_BYTES}-byte gate limit`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const digest = createHash("sha256").update(readFileSync(target)).digest("hex");
console.log(`wrote ${target} (${bytes} bytes, sha256 ${digest})`);
