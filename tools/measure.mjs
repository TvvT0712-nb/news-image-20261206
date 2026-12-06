// Measure the RENDER of src/page.html: every band's content height vs its
// box height, so hidden or overflowing text is caught by measurement, not
// by reading the HTML. Builds a probe page in /tmp that loads the entry in
// an iframe and reports offsetHeight vs scrollHeight per band into <title>.
// Usage: node tools/measure.mjs   (exit 1 if any band overflows)
import { execFileSync } from "node:child_process";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const probe = join(tmpdir(), `news-image-measure-${process.pid}.html`);
const pageUrl = `file://${join(root, "src", "page.html")}`;

const BANDS = [
  ".mast", ".daysent", ".nums", ".tl", ".hero", ".hero .txt",
  ".tier2", ".smalls", ".mapband", ".briefs", ".dcheck", ".foot",
];
const LISTS = [".tier2 .txt", ".smalls .txt", ".briefs .bcol"];

const probeScript = `
const d = document.querySelector("iframe").contentDocument;
const out = {};
function snap(el) {
  return el ? { h: el.offsetHeight, scroll: el.scrollHeight } : null;
}
for (const s of ${JSON.stringify(BANDS)}) out[s] = snap(d.querySelector(s));
for (const s of ${JSON.stringify(LISTS)}) {
  out[s] = [...d.querySelectorAll(s)].map(snap);
}
out.docH = d.documentElement.scrollHeight;
document.title = "M:" + JSON.stringify(out);
`;

writeFileSync(probe, `<!DOCTYPE html><html><head><meta charset="utf-8"><title>M:</title></head>
<body><iframe src="${pageUrl}" style="width:1024px;height:1024px;border:0"></iframe>
<script>
document.querySelector("iframe").addEventListener("load", () => { ${probeScript} });
</script></body></html>`);

const chrome = join(
  process.env.HOME ?? "",
  ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
);

let bad = 0;
let found = false;
try {
  const dom = execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--no-sandbox",
    "--allow-file-access-from-files", "--virtual-time-budget=5000",
    "--dump-dom", `file://${probe}`,
  ], { encoding: "utf8", stdio: "pipe" });
  const m = dom.match(/<title>M:(.*?)<\/title>/s);
  if (!m) {
    console.error("no measurement found in dump");
    bad = 1;
  } else {
    found = true;
    const data = JSON.parse(m[1]);
    for (const [k, v] of Object.entries(data)) {
      if (v && typeof v === "object" && "scroll" in v) {
        const over = v.scroll > v.h;
        if (over) bad++;
        console.log(`${k.padEnd(16)} height=${v.h} scrollHeight=${v.scroll}${over ? "  <-- OVERFLOW" : ""}`);
      } else if (Array.isArray(v)) {
        v.forEach((r, i) => {
          const over = r && r.scroll > r.h;
          if (over) bad++;
          console.log(`${`${k}[${i}]`.padEnd(16)} height=${r.h} scrollHeight=${r.scroll}${over ? "  <-- OVERFLOW" : ""}`);
        });
      } else {
        console.log(`${k.padEnd(16)} ${v}`);
      }
    }
  }
} catch (err) {
  console.error(`measure failed: ${err.message}`);
  bad = 1;
} finally {
  try { unlinkSync(probe); } catch { /* already gone */ }
}

if (!found) process.exit(1);
console.log(bad === 0 ? "measure: no overflow" : `measure: ${bad} OVERFLOW(S)`);
process.exit(bad === 0 ? 0 : 1);
