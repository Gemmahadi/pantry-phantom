// test-matching.js — test Pantry Phantom's matching logic via Node (no browser).
// Run: node tools/test-matching.js   (exit 0 = all scenarios pass)
// IMPORTANT: the normalizeName / ALIASES / ownsIngredient / pantryOwns /
// matchInfo functions below MIRROR the same functions in app.js.
// If the logic in app.js changes, update this file — and vice versa.
// The real browser test lives in dev/test-app.py (Playwright + CDP).
const { RECIPES } = require("../data/recipes.js");

// ---- mirror of app.js (start) ----
function normalizeName(s) {
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}
const ALIASES = {
  "rice": "white rice",
  "noodle": "egg noodles",
  "noodles": "egg noodles",
  "coconut cream": "coconut milk",
  "sugar": "granulated sugar",
  "soy sauce": "sweet soy sauce",
  "chili": "red chili",
  "chilli": "red chili",
  "onion": "shallot",
  "water spinach": "kangkung",
  "kangkong": "kangkung",
};
function ownsIngredient(pantryItem, ingredientName) {
  const p = normalizeName(ALIASES[pantryItem] || pantryItem);
  const n = normalizeName(ingredientName);
  if (p === n) return true;
  if (p.length >= 3 && n.length >= 3 && (n.includes(p) || p.includes(n))) return true;
  return false;
}
function pantryOwns(pantry, ingredientName) {
  for (const item of pantry) {
    if (ownsIngredient(item, ingredientName)) return true;
  }
  return false;
}
function matchInfo(recipe, pantry) {
  const essentials = recipe.ingredients.filter(i => i.essential);
  const denom = essentials.length > 0 ? essentials : recipe.ingredients;
  const haveEssential = denom.filter(i => pantryOwns(pantry, i.name));
  const have = recipe.ingredients.filter(i => pantryOwns(pantry, i.name));
  const missing = recipe.ingredients.filter(i => !pantryOwns(pantry, i.name));
  return {
    have, missing,
    missingEssential: missing.filter(i => i.essential),
    missingOptional: missing.filter(i => !i.essential),
    pct: Math.round((haveEssential.length / denom.length) * 100),
  };
}
// ---- mirror of app.js (end) ----

function rank(pantryItems) {
  const pantry = new Set(pantryItems.map(normalizeName));
  return RECIPES.map(r => ({ r, info: matchInfo(r, pantry) }))
    .sort((a, b) => b.info.pct - a.info.pct || a.info.missing.length - b.info.missing.length || a.r.time - b.r.time);
}

let failures = 0;
function check(cond, msg) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) failures++;
}
function top3(list) {
  return list.slice(0, 3).map(({ r, info }) => `${r.name} ${info.pct}%`).join(" | ");
}

// Scenario 1 — full Nasi Goreng ingredients -> Nasi Goreng 100% at the top.
const s1 = rank(["white rice", "egg", "shallot", "garlic", "sweet soy sauce", "salt", "cooking oil"]);
console.log("S1 top3:", top3(s1));
check(s1[0].r.id === "nasi-goreng" && s1[0].info.pct === 100, "S1: Nasi Goreng 100% first");
check(s1[0].info.missing.length === 1 && s1[0].info.missing[0].name === "red chili",
  "S1: Nasi Goreng only missing red chili (optional)");

// Scenario 2 — only "egg" -> egg recipes show up, nothing at 100%.
const s2 = rank(["egg"]);
console.log("S2 top3:", top3(s2));
check(s2[0].info.pct < 100, "S2: no recipe at 100% with only egg");
check(s2.every(({ info }) => info.pct < 100), "S2: all recipes < 100%");
check(s2.slice(0, 5).some(({ r }) => r.ingredients.some(i => normalizeName(i.name).includes("egg"))),
  "S2: an egg recipe is in the top 5");

// Scenario 3 — demo pantry (17 ingredients) -> at least 2 recipes at 100%, Nasi Goreng among them.
const s3 = rank(["white rice", "egg", "shallot", "garlic", "sweet soy sauce", "red chili", "cooking oil", "salt", "water", "chicken", "tempeh", "carrot", "cabbage", "tomato", "coconut milk", "bay leaf", "lemongrass"]);
console.log("S3 top3:", top3(s3));
const full3 = s3.filter(({ info }) => info.pct === 100);
console.log("S3 recipes at 100%:", full3.map(({ r }) => r.name).join(", "));
check(full3.length >= 2, `S3: >= 2 recipes at 100% with demo pantry (found ${full3.length})`);
check(full3.some(({ r }) => r.id === "nasi-goreng"), "S3: Nasi Goreng at 100% with demo pantry");
check(s3[0].info.pct === 100, "S3: first place is 100%");

// Scenario 4 — empty pantry -> all 0%, ordered by fewest missing ingredients
// (Ayam Geprek, 7 ingredients), then fastest.
const s4 = rank([]);
check(s4.every(({ info }) => info.pct === 0), "S4: empty pantry -> all 0%");
check(s4[0].r.id === "ayam-geprek" && s4[0].info.missing.length === 7,
  `S4: first place has fewest ingredients (Ayam Geprek, 7 ingredients)`);
check(s4[0].info.missing.length <= s4[1].info.missing.length, "S4: ascending order by missing ingredients");

// Scenario 5 — short input / alias: "rice" matches "white rice".
const s5 = rank(["rice", "egg", "shallot", "garlic", "sweet soy sauce", "salt", "cooking oil"]);
check(s5[0].r.id === "nasi-goreng" && s5[0].info.pct === 100, "S5: alias 'rice' -> 'white rice' still 100%");

// Scenario 6 — vegetarian + vegetable ingredients: Sayur Bayam must be 100% when its ingredients are complete.
const s6 = rank(["spinach", "shallot", "garlic", "salt", "water"]);
const bayam = s6.find(({ r }) => r.id === "sayur-bayam");
check(bayam && bayam.info.pct === 100, "S6: Sayur Bayam 100% with complete ingredients (corn optional)");

console.log(failures === 0 ? "\nAll matching scenarios pass." : `\n${failures} scenarios FAILED.`);
process.exit(failures === 0 ? 0 : 1);
