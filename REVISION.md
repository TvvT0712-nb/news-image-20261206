# REVISION NOTES — news-image-20261206 (build agent, session started after opening)

## Build

- v1 render: 302,256 B, sha256 3fda0642494389e847ca0c953fea1619ed78969030998c9cf09eb4ab19e5d3ea
- v2 render: 302,011 B, sha256 4c69c640f9405aa1a848a31e1dc86d20b14bfb7a92979582dd47e5c5005ebd77
- v3 render: 302,664 B, sha256 2cbe1ca07e1fe29b266b8f42d62982444c20b01bc277a8dfe68a1e66f98ffd26
- v4 render: 302,676 B, sha256 5386e413196fe918fd0839e7b5907a58860f5107c6472969d869f0e658466575
- All renders byte-identical across two Chromium runs; all 5 tests pass;
  `tools/measure.mjs` reports no overflow; kit `makefun check` passes
  competition_open, snapshot, license_osi (MIT), entrypoint (main.ts,
  node22); the only FAIL is transcripts_present (no transcripts given —
  the main agent bundles them), plus 5 at-submission checks for submit
  time (repo public, owner, created-after-open, commit pushed, duplicate
  snapshot). There is no local judge grade for this competition; the
  server grades every entry.

## Design (vs the Dec-5 top 5 — surpass, don't imitate)

- 28 stories, 6 continents (EU 5 · AF 1 · AS 8 · NA 10 · SA 1 · OC 1 ·
  GL 2 = 28, test-verified). 11 illustrated (hero + 2 tier-2 + 8 smalls,
  one a real data chart) + 17 briefs.
- Hero: UKRAINE GOES DARK — the day's biggest CONFIRMED story, scene
  readable with zero background knowledge (dark city, missile streaks,
  power pylons, Kaniv dam). Never a CLAIM, forecast, or scheduled event.
- Day sentence: three clauses, each a verified Dec-6 fact, each pointing
  at a card (hero, Gambia, F-16).
- Numbers strip: 6 numerals, all outcomes, 3 contrast pairs (25 missiles
  down vs 4 killed; 38% Barrow vs 27% Darboe; 5½–3½ chess).
- Map: full-width band, region counts ON it (navy pills, white text),
  numbered pins 1–11 with leader lines for the Europe/Gulf clusters.
- DATE CHECK: names kept Dec-6 items and excluded Dec-4/5 items with
  dates; no card contradicts it (the Dec-5 #2 flaw). Fort Hood execution
  (5 Dec), Gambia vote (5 Dec), F-16 crash (4 Dec), Ukraine barrage
  (4–5 Dec, blackouts apply 6 Dec), Papua toll 62 (4 Dec), Fujian tunnel
  fire 26 dead (4 Dec), Kim's China visit (1–3 Dec) are all excluded.

## Reverse-review rounds (measurement + visual, on the RENDER)

### Round 1 (v1 render)
- MEASURED: mast 81/76 (date 54px + sub + rule = 80px content in a 76px
  box) — the v2/v3 invisible-text class, caught by tools/measure.mjs.
- Visual: Gambia tally board obscured by the OFFICIAL badge (badge sits
  over "BARROW 38%"); map pills S. AMERICA 1 / AFRICA 1 collide with the
  totals line under the map; numbers label "BARROW, EARLY COUNT VS 27%
  DARBOE" wraps to two lines; hero dam and pylon too dark to read.
- Fixes (v2): mast date 54→50px; tally board moved down (y 12→40) and
  the ballot stack dropped; pills moved up (S. AMERICA to the Atlantic
  gap east of the continent, AFRICA to the gap west of Africa; pins 2
  and 8 re-seated with leader lines); numbers label shortened to one
  line; dam/water lightened, pylon stroke brightened, fire glows enlarged.
- Test fixes in the same round (3 test bugs, not page bugs): wrong marker
  text, region-count regex double-counting map pills, README missing the
  hero headline. Tests 5/5 after.

### Round 2 (v2 render, vs Dec-5 top 1)
- Visual H2H vs #1 voryxis: #1's date is ~90px in a taller masthead and
  its three lead scenes are richer — my 50px date and 216px hero are the
  gaps. Fixes (v3): hero pylons enlarged into a proper lattice tower
  plus a second standing pylon (power-grid story now reads at 300px);
  mast date 50→54px by tightening mast margins (content 74/76).
- Re-verified: no overflow, 5/5 tests, byte-identical renders.

### Round 3 (v3 render, interface review)
- Contrast computed from the palette (WCAG): white/navy 14.57:1,
  gold/navy 9.02:1, ink/cream 18.38:1, red/cream 9.11:1, grey #555/white
  7.46:1, white/TODAY-green 5.40:1, #33475e/map 8.52:1 — all pass 4.5:1.
  One FAIL found: white on CLAIM-orange #b26a00 = 4.24:1. Fix (v4):
  CLAIM badge #b26a00 → #7d4a00 = 7.36:1. Re-verified: no overflow,
  5/5 tests, byte-identical renders, 300px downscale viewed (date, hero
  headline, numbers strip, tier-2 headlines all read; briefs grey, same
  as the top 5).
- Remaining nits are within judge noise: Gambia hand is abstract, map
  pins cluster at 300px like the top 5, hero dam still subtle.

## Local head-to-head (diagnostic, NOT a submit gate; builder's own
## judgement on the RENDERS, RULES.txt criteria verbatim)

- vs Dec-5 #1 voryxis (990,958, 27 stories, 3 equal leads): LEVEL
  (margin 1 either way by order) — C1/C3 tie; C2 level (28 vs 27);
  my hero + day sentence + chart vs #1's bigger date and richer lead
  scenes; C5 leans #1 slightly.
- vs Dec-5 #5 silver-pika-65-1959 (988,904, 40 stories): WIN, margin 2
  — hero hierarchy + day sentence + numbers strip under the masthead
  (not a corner box) + honest DATE CHECK vs #5's 13 equal cards and its
  Papua-62 date slip; breadth saturates, 40 stories buy nothing.
- vs our Dec-5 v5 (control, rank ~270, judge ~977k): LEVEL to a hair
  WIN, margin 1 — my hero scene (dark city + missiles) is instantly
  legible where v5's marble-vote hero was not (the v3 post-mortem
  failure); v5 keeps the bigger date and richer lead scenes.

## Top-5 weaknesses aimed at (bidirectional reverse)

- #1–#5 no hero / no hierarchy — one true lead answers it.
- Smalls are pictograms — every small is a depictive scene; the Bitcoin
  card is a real data chart, which none of them has.
- Decorative map — ours carries region counts ON it, summing to 28.
- Numbers as forecasts/schedules — ours are all outcomes with contrast
  pairs.
- CLAIM as card #1 (#2/#4) — our CLAIM (F-16 probe) is tier-2, badged.
- No editorial voice — the day sentence is the voice none of them has.

## Security check (HARD GATE — bug-hunter 5-phase audit, subagent)

- Audit of the six files authored in this session (src/page.html,
  main.ts, test.mjs, tools/render.mjs, tools/measure.mjs, README.md):
  **no findings**. 18 candidates killed with reasons (execFileSync arg
  arrays, env/CLI path handling, --no-sandbox / --allow-file-access
  with only the author's own static page, /tmp probe naming, JSON.parse
  of own output, ReDoS patterns, determinism). Hardening notes only:
  --no-sandbox and the PID-suffixed /tmp probe name, both with no
  reachable untrusted input in this deployment — accepted, no fix.
- Secret scan across all six files: no hits, no credential/key/token/
  wallet material present.

## Notes for the main agent

- This entry was written fresh in this session; the workdir previously
  held a cancelled agent's v4 (Gambia marble hero, Fort Hood as a
  tier-2 card, "Yas Marina crowns a season" error). That v4 is in git
  history (commit 6cf2d39); the working tree now holds my entry instead.
  Do NOT submit v4.
- I did NOT commit: a system execution-risk notice on the pre-existing
  repo blocked git commands in it. The parent must review and commit.
- I did NOT bundle, submit, or push — the main agent does that.
  Bundle must attach this session's transcript + usage rows (still
  need attaching) for the transcript gate.
- Prior-agent docs left in the tree (WIN-CRITERIA.md,
  INTERFACE-REVIEW.md) describe v4, not this entry; they are not part
  of the shipped program. Authorship share of my files is ~80% of the
  counted lines, above the 30% bar.
