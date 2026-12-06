// Tests for news-image-20261206 (main.ts copy script + src/page.html)
// Run: node --test test.mjs   (from this directory)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = process.cwd();
const PAGE = readFileSync(join(ROOT, "src", "page.html"), "utf8");
const ENTRY = readFileSync(join(ROOT, "entry.png"));
const README = readFileSync(join(ROOT, "README.md"), "utf8");

function crc32(data) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table.push(c >>> 0);
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = table[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const MARKERS = [
  // masthead + day sentence + numbers strip
  "SUNDAY 6 DECEMBER 2026",
  "Russia&rsquo;s barrage leaves Ukraine dark",
  "Gambia counts its votes with Barrow ahead",
  "friendly-fire probe",
  "13</div>",
  "25</div>",
  "38%",
  "5&frac12;&ndash;3&frac12;",
  // hero + tier 2
  "UKRAINE GOES DARK",
  "Kaniv dam",
  "GAMBIA COUNTS ITS VOTES",
  "Barrow leads the early count",
  "JET DOWN OVER HORMUZ",
  "its own fire downed an F-16",
  // smalls 4-11
  "MINE ATTACK KILLS 8",
  "DOHA FORUM, DAY 2",
  "CHESS: GAME 10 TODAY",
  "F1 FINALE TODAY",
  "BITCOIN BELOW $42,000",
  "LE PEN MEETS MELONI",
  "GAZA BRACES FOR STORM",
  "BOLSONARO LEAVES HOSPITAL",
  // briefs 12-28
  "satellite-based missile interception",
  "Nvidia</b> delays its 10-Q",
  "300% tariffs",
  "23 hours a day",
  "600,000+ Russian troops",
  "Houthis threaten Riyadh",
  "needs no peace deal with Iran",
  "$1.5tn defence budget",
  "Liang Jiecai",
  "ICE shooting",
  "chemical plant in Tver",
  "5th Arizona fab",
  "John Wayne",
  "Mangione",
  "Hezbollah</b> launches a political movement",
  "warn on encryption",
  "Bougainville",
  // map + date check
  "EUROPE 5",
  "AFRICA 1",
  "ASIA 8",
  "N. AMERICA 10",
  "S. AMERICA 1",
  "OCEANIA 1",
  "GLOBAL 2",
  "DATE CHECK",
  "Fort Hood execution 5 Dec",
  "F-16 crash 4 Dec",
  "Papua toll 62, 4 Dec",
  "Fujian tunnel fire 26 dead, 4 Dec",
];

test("page contains every story marker", () => {
  for (const m of MARKERS) assert.ok(PAGE.includes(m), `missing marker: ${m}`);
});

test("region counts sum to the story total (28)", () => {
  // Count only the totals line under the map, not the per-continent pills.
  const mcount = PAGE.match(/<div class="mcount">(.*?)<\/div>/s);
  assert.ok(mcount, "no .mcount totals line found");
  const counts = [...mcount[1].matchAll(/(EUROPE|AFRICA|ASIA|N\. AMERICA|S\. AMERICA|OCEANIA|GLOBAL) (\d+)/g)]
    .map((m) => Number(m[2]));
  assert.equal(counts.length, 7, `expected 7 region counts, got ${counts.length}`);
  const sum = counts.reduce((a, b) => a + b, 0);
  assert.equal(sum, 28, `region counts sum to ${sum}, expected 28`);
  const briefs = (PAGE.match(/<div class="bcol">/g) || []).length;
  assert.equal(briefs, 2, `expected 2 brief columns, got ${briefs}`);
  const briefPs = (PAGE.match(/<p><b>\d+<\/b>/g) || []).length;
  assert.equal(briefPs, 17, `expected 17 briefs, got ${briefPs}`);
});

test("entry.png is a valid 1024x1024 PNG under 1 MiB", () => {
  assert.ok(ENTRY.length <= 1048576, `entry.png is ${ENTRY.length} bytes, over 1 MiB`);
  assert.deepEqual([...ENTRY.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const w = ENTRY.readUInt32BE(16);
  const h = ENTRY.readUInt32BE(20);
  assert.equal(w, 1024);
  assert.equal(h, 1024);
  // walk chunks, verify CRCs and IEND termination
  let off = 8;
  let sawIEND = false;
  while (off < ENTRY.length) {
    const len = ENTRY.readUInt32BE(off);
    const type = ENTRY.toString("ascii", off + 4, off + 8);
    const crcStored = ENTRY.readUInt32BE(off + 8 + len);
    const crcCalc = crc32(ENTRY.subarray(off + 4, off + 8 + len));
    assert.equal(crcStored, crcCalc, `bad CRC in ${type} chunk`);
    off += 12 + len;
    if (type === "IEND") { sawIEND = true; break; }
  }
  assert.ok(sawIEND, "no IEND chunk");
  assert.equal(off, ENTRY.length, "trailing bytes after IEND");
});

test("main.ts copies entry.png byte-identically to MAKEFUN_OUTPUT_DIR", () => {
  const dir = mkdtempSync(join(tmpdir(), "news-image-20261206-"));
  execFileSync("node", ["main.ts"], { cwd: ROOT, env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir }, stdio: "pipe" });
  const out = join(dir, "entry.png");
  assert.ok(existsSync(out), "main.ts wrote no entry.png");
  const written = readFileSync(out);
  assert.equal(
    createHash("sha256").update(written).digest("hex"),
    createHash("sha256").update(ENTRY).digest("hex"),
    "copied bytes differ from committed entry.png",
  );
});

test("README leads with the make.fun badges and names the entry", () => {
  assert.ok(README.includes("make.fun/badge/news-image-20261206.svg"), "missing badge image");
  assert.ok(README.includes("make.fun/bounty/news-image-20261206"), "missing bounty link");
  assert.ok(README.includes("28 stories"));
  assert.ok(README.includes("UKRAINE GOES DARK"));
});
