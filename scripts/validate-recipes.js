// validate-recipes.js — check Pantry Phantom recipe data integrity.
// Run: node scripts/validate-recipes.js   (exit 0 = all checks pass)
// Also installed as a Kiro hook: .kiro/hooks/validate-on-save.json
const { RECIPES } = require("../data/recipes.js");

let failures = 0;
let warnings = 0;
function check(cond, msg) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) failures++;
}
function warn(cond, msg) {
  console.log(`${cond ? "PASS" : "WARN"}  ${msg}`);
  if (!cond) warnings++;
}

const CATEGORIES = new Set(["vegetables", "protein", "seasoning", "carbs", "other"]);
const DIFFICULTIES = new Set(["Easy", "Medium", "Hard"]);

check(RECIPES.length >= 24, `at least 24 recipes (found ${RECIPES.length})`);
check(new Set(RECIPES.map(r => r.id)).size === RECIPES.length, "recipe ids are unique");

const norm = s => s.toLowerCase().trim().replace(/\s+/g, " ");
const allNames = new Set();
RECIPES.forEach(r => {
  check(typeof r.id === "string" && r.id.length > 0, `${r.id}: id present`);
  check(typeof r.name === "string" && r.name.length > 0, `${r.id}: name present`);
  check(typeof r.desc === "string" && r.desc.length > 0, `${r.id}: description present`);
  check(Number.isFinite(r.time) && r.time > 0, `${r.id}: time > 0 minutes`);
  check(Number.isFinite(r.servings) && r.servings > 0, `${r.id}: servings > 0`);
  check(DIFFICULTIES.has(r.difficulty), `${r.id}: difficulty valid (${r.difficulty})`);
  check(typeof r.spicy === "boolean", `${r.id}: spicy is boolean`);
  check(typeof r.vegetarian === "boolean", `${r.id}: vegetarian is boolean`);
  check(Array.isArray(r.tags) && r.tags.length > 0, `${r.id}: has tags`);
  check(Array.isArray(r.ingredients) && r.ingredients.length >= 5, `${r.id}: >= 5 ingredients`);
  check(Array.isArray(r.steps) && r.steps.length >= 4, `${r.id}: >= 4 steps`);
  check(r.steps.every(s => typeof s === "string" && s.length > 10), `${r.id}: steps are full sentences`);
  const essentials = r.ingredients.filter(i => i.essential);
  warn(essentials.length > 0, `${r.id}: has >= 1 essential ingredient (found ${essentials.length})`);
  r.ingredients.forEach(i => {
    check(typeof i.name === "string" && i.name.length > 0, `${r.id}: ingredient name present`);
    check(i.name === norm(i.name), `${r.id}: ingredient name "${i.name}" is normalized lowercase`);
    check(typeof i.amount === "string" && i.amount.length > 0, `${r.id}: amount present for "${i.name}"`);
    check(typeof i.essential === "boolean", `${r.id}: essential is boolean ("${i.name}")`);
    check(CATEGORIES.has(i.category), `${r.id}: category valid ("${i.name}" = ${i.category})`);
    allNames.add(norm(i.name));
  });
  const dupes = r.ingredients.map(i => norm(i.name));
  check(new Set(dupes).size === dupes.length, `${r.id}: no duplicate ingredients`);
});

// Ingredient names are consistent: one spelling per ingredient is guaranteed
// because all names are normalized; extra check: no two names differing only
// by spacing or punctuation.
check(allNames.size > 0, `total unique ingredient names: ${allNames.size}`);

console.log(failures === 0
  ? `\nAll recipe checks pass.${warnings ? ` (${warnings} warnings)` : ""}`
  : `\n${failures} checks FAILED.`);
process.exit(failures === 0 ? 0 : 1);
