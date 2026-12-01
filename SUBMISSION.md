# Kiroween 2026 — Submission packet: Pantry Phantom

> For robo/coordinator: everything needed to fill in the Devpost form.
> Submitted 30 Nov 2026 — see STATUS.md for the current state and the
> 2 Dec 2026 English-translation update.

## Hackathon

- **Event:** Kiroween 2026 — https://kiroween.devpost.com/
- **Category:** Costume Contest (any app + a polished, unforgettable Halloween UI)
- **Deadline:** Friday, 4 Dec 2026, 2:00 PM PT (= Saturday, 5 Dec 2026, 05:00 WIB)
- **Prizes:** $100,000+ (1st $30,000, 2nd $20,000, 3rd $10,000). Registration free.
- **Eligibility:** Indonesia is NOT on the excluded-countries list.
  New project (built 30 Oct – 4 Dec 2026). Solo team (Adi / GEMMA WORKS).
  The Pantry Phantom idea is from 18 Nov 2026, never built before 30 Oct —
  still eligible as a new project.

## Project

- **Name:** Pantry Phantom
- **Tagline:** "Find recipes from what's in your kitchen."
- **What it is:** A free, no-sign-up web app that matches 26 real
  Indonesian recipes against the ingredients in the user's pantry. Match
  percentage, missing ingredients, shopping list, favorites, filters,
  "Cook tonight" mode, and "Summon a recipe". Fully static, works offline,
  nothing leaves the browser.
- **Live URL:** https://gemmaworks.web.id/pantry-phantom/ (live, 30 Nov 00:23 WIB, HTTP 200; re-deployed in English 2 Dec 2026 — see STATUS.md)
- **Public GitHub repo:** https://github.com/Gemmahadi/pantry-phantom (public, MIT)
- **Demo video:** https://youtu.be/3s_1dHkek6k (43.6 sec, public, Gemma Hadi channel, uploaded 30 Nov 00:28 WIB — no 2SV)
- **License:** MIT (LICENSE file in the repo root; show it in the repo About section).

## Devpost fields (drafts — the submitted English text is on Devpost)

### Elevator pitch (short description)

Pantry Phantom ends the 6 PM "what do I cook tonight?" panic:
tell it what's in your pantry and it shows which of 26 real Indonesian
recipes you can cook right now, how close you are to the others, and what
you need to buy. No account, no tracking, no wasted food — just a friendly
ghost in a haunted kitchen.

### What it does (long description)

Open Pantry Phantom and stock your virtual pantry — type ingredients or tap
quick-add chips by category. Every recipe instantly shows a match percentage:
100% recipes glow green ("you have everything!"), the rest list exactly
which ingredients you're still missing. Open any recipe for quantities and
step-by-step instructions, send the missing ingredients to the shopping list
in one tap, save favorites, filter by spicy, time, or vegetarian,
or press "Cook tonight" and let the Phantom decide dinner.
All 26 recipes are real and cookable — Nasi Goreng, Soto Ayam, Rawon,
Sayur Lodeh, Rendang, Gado-Gado — with a polished dark Halloween UI,
floating ghosts, and orange pumpkin accents. Your pantry never leaves your
device: stored in localStorage, no account, no server.

### How we built it (Kiro write-up — use KIRO_USAGE.md as the source)

Built spec-first with Kiro: requirements, design doc, and a trackable task
list in `.kiro/specs/pantry-phantom/`; steering files (product/tech/structure)
in `.kiro/steering/`; and two schema-v1 agent hooks in `.kiro/hooks/`
(syntax check + recipe validation on save). Kiro CLI 3.4.0 installed and
verified on Linux; the project owner logged in to Kiro via Google and redeemed
4,000 Kiroween credits on 30 Nov 2026. See KIRO_USAGE.md for the full honest
record, including the one remaining step: `kiro-cli` login to enable an
interactive agent session in the repo.

### Challenges we ran into

- The first build (18 Nov) was stuck on the Kiro login: the CLI needs a browser
  OAuth flow (AWS Builder ID) that a headless build environment can't do —
  the spec/steering/hook artifacts were written following Kiro's documented
  official format and validated manually. Login + credit redemption were
  finally done by the owner himself on 30 Nov 2026.
- Chromium on this VM crashed with Playwright's default launch flags (SIGTRAP)
  — fixed by launching Chrome manually + connecting via CDP.
- A real bug caught by verification on 30 Nov: TDZ `const pantry` in
  `matchInfo()` (a local variable shadowing the global) — fixed before release;
  the browser test afterwards passed 14/14, 0 JS errors.
- Phone screenshots came out blank on the first capture (viewport resize
  + a still-running smooth scroll) — fixed by disabling smooth scroll and
  using longer waits; phone rendering verified good.

### What's next

- Optional: `kiro-cli` login and re-run the spec tasks through a live agent.
- More recipes (seasonal sets), share your pantry via a link, metric/imperial toggle.

## Submission checklist

- [x] Working app, verified in a real browser (Playwright, 0 page errors)
- [x] Public GitHub repo ready (this folder; MIT license)
- [x] `/.kiro` directory in the repo root with specs, steering, hooks (NOT in .gitignore)
- [x] Demo video < 3 minutes recorded (`dev/demo/pantry-phantom-demo.mp4`, 43.6 sec)
- [x] Screenshots (`shots/`)
- [x] Honest Kiro usage write-up (`KIRO_USAGE.md`)
- [x] Owner's Kiro account + 4,000 active Kiroween credits (0/4000 used, 30 Nov 2026)
- [x] Push repo to public GitHub — done 30 Nov 00:22 WIB (https://github.com/Gemmahadi/pantry-phantom)
- [x] Deploy live URL — done 30 Nov 00:23 WIB (https://gemmaworks.web.id/pantry-phantom/, HTTP 200)
- [x] Upload demo video to YouTube (public) — done 30 Nov 00:28 WIB: https://youtu.be/3s_1dHkek6k
- [x] Submit on Devpost before 4 Dec 2026 2:00 PM PT — done 30 Nov (submission ID 1326216)
- [ ] English-translation fix (organizer request, 2 Dec 2026) — app + recipes + docs translated to English, live site re-deployed and fixed (was serving a 404 for `data/recipes.js`), English screenshots in progress, Devpost images + testing instructions update pending — deadline 5 Dec 2026 05:00 WIB
