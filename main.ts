// news-image-20261206 — "Sum up 6 December's world news in one image"
//
// The picture is drawn in src/page.html: hand-written HTML, CSS and
// inline-SVG scenes forming a newspaper front page for Sunday
// 6 December 2026. It is screenshotted at 1024x1024 with headless
// Chromium using only local system fonts, and committed here as entry.png,
// so the repository carries its own provenance (page source + render
// script).
//
// This program is the entry the competition's RULES.txt blesses: a repo
// holding the image and a one-line program that copies it to the output
// directory. Node 22, standard library only — no network, no clock, no
// randomness — so two runs write byte-identical files. It also refuses to
// place an invalid file: the PNG magic and the 1 MiB limit are checked
// before anything is written.
//
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const IMAGE_NAME = "entry.png";
const DEFAULT_OUT = "/output";
const MAX_BYTES = 1048576;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function outputDir(): string {
  const env = process.env.MAKEFUN_OUTPUT_DIR;
  return env !== undefined && env !== "" ? env : DEFAULT_OUT;
}

function imagePath(): string {
  return join(dirname(fileURLToPath(import.meta.url)), IMAGE_NAME);
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function main(): void {
  const source = readFileSync(imagePath());
  const magicOk = PNG_MAGIC.every((b, i) => source[i] === b);
  if (!magicOk) throw new Error(`${IMAGE_NAME} is not a PNG`);
  if (source.length > MAX_BYTES) {
    throw new Error(`${IMAGE_NAME} is ${source.length} bytes, over the 1 MiB limit`);
  }
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const dest = join(dir, IMAGE_NAME);
  copyFileSync(imagePath(), dest);
  const written = readFileSync(dest);
  console.log(`wrote ${dest} (${written.length} bytes, sha256 ${sha256(written)})`);
}

main();
