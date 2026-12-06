// Render src/page.html to entry.png with headless Chromium.
// Usage: node tools/render.mjs [out.png] [--twice]
// The page is static HTML/CSS/SVG using local system fonts only: no
// network, no clock, no randomness, so two renders must be identical.
import { execFileSync } from "node:child_process";
import { readFileSync, unlinkSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const page = join(root, "src", "page.html");
const positional = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const out = resolve(positional[0] ?? join(root, "entry.png"));
const twice = process.argv.includes("--twice");

const CANDIDATES = [
  process.env.CHROME,
  join(process.env.HOME ?? "", ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome"),
  join(process.env.HOME ?? "", ".cache/ms-playwright/chromium-1248/chrome-linux64/chrome"),
  "/opt/meta-chromium/chrome",
  "chromium",
  "google-chrome",
].filter(Boolean);

function findChrome() {
  for (const c of CANDIDATES) {
    try {
      execFileSync(c, ["--version"], { stdio: "ignore" });
      return c;
    } catch {
      // try the next candidate
    }
  }
  throw new Error("no headless Chromium found; set CHROME to its path");
}

function shot(chrome, dest) {
  execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--window-size=1024,1024",
    "--virtual-time-budget=5000",
    `--screenshot=${dest}`,
    `file://${page}`,
  ], { stdio: "pipe" });
}

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

// The page writes its scrollHeight into <title> so we can gate overflow.
function pageHeight(chrome) {
  const dom = execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--virtual-time-budget=5000",
    "--dump-dom",
    `file://${page}`,
  ], { encoding: "utf8", stdio: "pipe" });
  const m = dom.match(/<title>H:(\d+)<\/title>/);
  return m ? Number(m[1]) : null;
}

const chrome = findChrome();
const height = pageHeight(chrome);
console.log(`chrome: ${chrome}`);
console.log(`page scrollHeight: ${height} (must be <= 1024)`);
if (height !== null && height > 1024) {
  console.error(`ERROR: page overflows the 1024px viewport by ${height - 1024}px`);
  process.exit(1);
}

shot(chrome, out);
console.log(`rendered ${out} (${readFileSync(out).length} bytes, sha256 ${sha256(out)})`);

if (twice) {
  const second = `${out}.second.png`;
  shot(chrome, second);
  const h1 = sha256(out);
  const h2 = sha256(second);
  console.log(`second render sha256 ${h2}`);
  unlinkSync(second);
  if (h1 !== h2) {
    console.error("ERROR: two Chromium renders differ — not deterministic");
    process.exit(1);
  }
  console.log("determinism: two renders byte-identical");
}
