# 👻 Pantry Phantom

**What can I cook tonight with what's already in my kitchen?**

Pantry Phantom is a free, no-sign-up web app that matches
**26 real Indonesian recipes** against the ingredients already in your kitchen — with
a Halloween twist. Tell the Phantom what's in your pantry, and it shows each
recipe's match percentage, exactly which ingredients you're still missing, then collects
the missing ones into a shopping list.

Built for **Kiroween 2026** (Costume Contest) by **GEMMA WORKS**.

![Pantry Phantom — recipe grid](shots/02-demo-pantry.png)

## Try it

No installation, no account. Open `index.html` in a browser, or run a
local server:

```bash
python3 -m http.server 8321
# open http://localhost:8321
```

Or deploy this folder to any static host (GitHub Pages, Netlify, nginx).

## Features

- 🧺 **Pantry** — type ingredients (with live suggestions) or tap quick-add
  chips for Indonesian pantry ingredients by category (Carbs, Protein, Vegetables,
  Seasoning, Other). Saved in your browser, persists after reload.
- 🔍 **Live matching** — every recipe shows a match percentage computed
  from ESSENTIAL ingredients only; 100% recipes glow green. Tolerant name
  matching (aliases + substring), so "rice" still matches "white rice".
- 🍲 **26 real Indonesian recipes** — Nasi Goreng, Soto Ayam, Rawon, Sayur Lodeh,
  Rendang, Gado-Gado, Tempe Orek, and more. Real ingredients + steps,
  not made up.
- 🌙 **Cook tonight** — one button opens the best-matching recipe.
- 🎛️ **Filters** — search, spicy/not spicy, under 30 minutes, vegetarian only,
  favorites only, sort (best match / quickest / A–Z).
- 📖 **Recipe details** — full ingredients with quantities and essential marks,
  numbered steps, share button.
- 🛒 **Shopping list** — one tap adds a recipe's missing ingredients;
  check off items you've bought, copy the list, clear the list.
- 🔮 **Summon a recipe** — random pick, preferring matches ≥ 60%.
- ♥ **Favorites** — saved in your browser.
- 🕷️ **Halloween UI** — dark haunted-kitchen theme, floating ghosts,
  orange pumpkin accents. Mobile responsive.

## Privacy

Your pantry, favorites, and shopping list are stored **only in your browser**
(`localStorage`). Nothing is sent to a server. No account, no tracking, no ads.

## How it was built (Kiro)

This project was built following Kiro's spec-driven flow:

- **Specs** — `.kiro/specs/pantry-phantom/` holds `requirements.md`,
  `design.md`, and `tasks.md` (plan + verification log).
- **Steering** — `.kiro/steering/` holds `product.md`, `tech.md`, `structure.md`.
- **Hooks** — `.kiro/hooks/` holds two schema-v1 hooks
  (syntax check + recipe validation on file save).

See **[KIRO_USAGE.md](KIRO_USAGE.md)** for an honest, detailed write-up
of what was actually done with Kiro — including what still needs a logged-in
Kiro session. In short: Kiro CLI 3.4.0 installed and verified on Linux;
the project owner (Adi) logged in to Kiro via Google and redeemed 4,000
Kiroween credits on 30 Nov 2026; the spec/steering/hook artifacts were
written following Kiro's official format and validated against the official docs.

## Test it yourself

```bash
node --check data/recipes.js && node --check app.js   # syntax
node scripts/validate-recipes.js                     # recipe data integrity
node tools/test-matching.js                          # matching logic (6 scenarios)
PYTHONPATH=$HOME/.local/lib/python3.12/site-packages python3 dev/test-app.py   # e2e browser + screenshots
```

Browser test (30 Nov 2026) passed 14/14 with 0 JS errors: empty pantry →
demo pantry (17 ingredients, 6 recipes at 100%) → recipe modal 88% → shopping list +3 →
vegetarian filter (9 recipes) → <30 min filter (10 recipes) → search "rendang"
(1 recipe) → cook tonight (Nasi Goreng) → favorite → summon recipe →
390px phone view. Screenshots: `shots/`. Demo video: `dev/demo/pantry-phantom-demo.mp4` (43.6 sec).

## Tech

Pure HTML + CSS + JavaScript. No framework, no bundler, no backend,
no runtime dependencies, no CDN.

## License

MIT — see [LICENSE](LICENSE).
