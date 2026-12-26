#!/usr/bin/env node
// wordless-standoff: copy assets/entry.jpg -> <out>/entry.png
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { argv } from "node:process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const BYTES_LIMIT = 1048576;
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));

function parseOut() {
  const outIdx = argv.indexOf("--out");
  if (outIdx >= 0 && argv[outIdx + 1]) {
    return argv[outIdx + 1];
  }
  return process.env.OUTPUT_DIR ?? "/output";
}

async function main() {
  const outDir = parseOut();
  const src = join(SCRIPT_DIR, "assets/entry.jpg");

  let srcBuf: Buffer;
  try {
    srcBuf = await readFile(src);
  } catch {
    console.error(`Source missing or unreadable: ${src}`);
    process.exit(1);
  }

  if (srcBuf.length > BYTES_LIMIT) {
    console.error(`Source too large: ${srcBuf.length} bytes (limit ${BYTES_LIMIT})`);
    process.exit(1);
  }

  const outName = `${outDir}/entry.png`;
  await mkdir(outDir, { recursive: true });
  await writeFile(outName, srcBuf);

  const sha = createHash("sha256").update(srcBuf).digest("hex");
  console.log(`written ${outName} (${srcBuf.length} bytes, sha256 ${sha})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

