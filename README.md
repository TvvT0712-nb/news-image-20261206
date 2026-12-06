[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/TvvT0712-nb/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/TvvT0712-nb/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)

# news-image-20261206 — Sum up 6 December's world news in one image

One image that sums up Sunday 6 December 2026: 28 stories across 6
continents, led by the Ukraine blackout — blackouts across the country
today after Russia's overnight barrage hit 13 regions — with Gambia
counting its votes (Barrow 38% early), the F-16 friendly-fire probe over
Hormuz, chess Game 10, the Abu Dhabi F1 finale, and Le Pen meeting
Meloni in Rome. A newspaper front page: monumental date masthead, a
day sentence, a numbers strip of outcome numerals with contrast pairs,
a true hero with a scene readable at a glance, two tier-2 cards, eight
illustrated smalls (one a real data chart), a full-width map carrying
region counts, seventeen briefs, and an honest DATE CHECK that names
what was kept and what was excluded, with dates.

## How it is built

`src/page.html` is hand-written HTML, CSS and inline-SVG scenes. It is
screenshotted at 1024x1024 with headless Chromium (local system fonts
only) and committed here as `entry.png`. `main.ts` is the entry program:
it copies the committed image to the output directory (Node 22, standard
library only, no network, no clock, no randomness — two runs write
byte-identical files; it also checks the PNG magic and the 1 MiB limit
before writing).

## Run

```
node tools/render.mjs            # render src/page.html -> entry.png
node tools/render.mjs --twice    # render twice, fail unless byte-identical
node tools/measure.mjs           # measure every band's content vs its box
node --test test.mjs             # markers, region-count sum, PNG validity, copy
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout budget (1024px)

mast 76 · daysent 32 · nums 54 · timeline 24 · hero 216 · tier2 128 ·
smalls 98 + 98 · map 84 · briefs ~152 · datecheck 44 · foot 12.

## Story list (28 = 11 illustrated + 17 briefs)

Illustrated: 1 UKRAINE GOES DARK (hero) · 2 Gambia count · 3 F-16 probe ·
4 Pakistan mine attack · 5 Doha Forum day 2 · 6 Chess Game 10 ·
7 F1 finale · 8 Bitcoin below $42,000 (chart) · 9 Le Pen–Meloni ·
10 Gaza storm · 11 Bolsonaro leaves hospital.
Briefs 12–28: China satellite intercept test · Nvidia 10-Q delay ·
Trump 300% tariff warning · US stocks 23-hour trading · UK spy chief
600,000+ · Saudi coalition vs Houthis · CIA chief, no Iran deal ·
Hegseth $1.5tn budget · NYC march for Liang Jiecai · ICE San Antonio ·
Ukraine hits Redkino plant · TSMC 5th Arizona fab · Trump renames
forest for John Wayne · Mangione 25-year ask · Hezbollah political
movement · OpenAI/Anthropic encryption warning · Bougainville bid
rejected (2 Dec).

Regions: EUROPE 5 · AFRICA 1 · ASIA 8 · N. AMERICA 10 · S. AMERICA 1 ·
OCEANIA 1 · GLOBAL 2 = 28. Every figure was verified from AP / Reuters /
CNN / BBC / Kyiv Independent searches on 6 Dec 2026 before use. The
DATE CHECK on the page names the Dec-4/5 items excluded (Fort Hood
execution 5 Dec, Gambia vote 5 Dec, F-16 crash 4 Dec, Ukraine barrage
4–5 Dec, Papua toll 62 on 4 Dec, Fujian tunnel fire 26 dead on 4 Dec,
Kim's China visit 1–3 Dec) and the Dec-6 items kept.
