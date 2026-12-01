// Pantry Phantom — app logic. No build step, no backend, no dependencies.
// Pantry, favorites, and shopping list are stored in localStorage; recipes come from data/recipes.js.
// The matching functions (normalizeName, ALIASES, ownsIngredient, matchInfo) are
// pure functions — they don't touch the DOM — so they can be tested via Node
// (see tools/test-matching.js, which mirrors these functions).

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- Normalization & matching ----------
function normalizeName(s) {
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}

// Short aliases: words users commonly type -> canonical ingredient name in the recipes.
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

// Does one pantry item (pantryItem, already normalized) satisfy
// one recipe ingredient (ingredientName)? Match on exact equality, after
// aliasing, or when one contains the other (substring, min. 3 characters).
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

// Score = ESSENTIAL ingredients owned / total essential ingredients x 100%.
// If a recipe has no essential ingredients, the denominator is all ingredients.
function matchInfo(recipe, pantrySet) {
  const p = pantrySet || pantry;
  const essentials = recipe.ingredients.filter(i => i.essential);
  const denom = essentials.length > 0 ? essentials : recipe.ingredients;
  const haveEssential = denom.filter(i => pantryOwns(p, i.name));
  const have = recipe.ingredients.filter(i => pantryOwns(p, i.name));
  const missing = recipe.ingredients.filter(i => !pantryOwns(p, i.name));
  const missingEssential = missing.filter(i => i.essential);
  const missingOptional = missing.filter(i => !i.essential);
  return {
    have, missing, missingEssential, missingOptional,
    pct: Math.round((haveEssential.length / denom.length) * 100),
  };
}

// ---------- Quick-add chips (Indonesian pantry ingredients, canonical names matching the recipe data) ----------
const PANTRY_AISLES = [
  { name: "Carbs", items: ["white rice", "rice", "egg noodles", "potato", "glass noodles"] },
  { name: "Protein", items: ["egg", "boiled egg", "chicken", "beef", "oxtail", "tempeh", "tofu", "meatballs"] },
  { name: "Vegetables", items: ["carrot", "cabbage", "spinach", "kangkung", "tomato", "sweet corn", "long beans", "chayote", "bean sprouts", "green beans", "cauliflower", "mustard greens", "celery", "spring onion"] },
  { name: "Seasoning", items: ["shallot", "garlic", "red chili", "bird's eye chili", "sweet soy sauce", "soy sauce", "oyster sauce", "salt", "granulated sugar", "palm sugar", "cooking oil", "coconut milk", "lemongrass", "bay leaf", "kaffir lime leaf", "ginger", "turmeric", "galangal", "coriander", "candlenut", "tamarind", "nutmeg"] },
  { name: "Other", items: ["water", "wheat flour", "grated coconut", "banana leaf", "crackers"] },
];

// All unique ingredient names from the recipe data (for type-ahead suggestions).
const ALL_INGREDIENT_NAMES = [...new Set(RECIPES.flatMap(r => r.ingredients.map(i => normalizeName(i.name))))].sort();

function labelFor(name) {
  return name.replace(/(^|\s)\w/g, c => c.toUpperCase());
}

// ---------- State ----------
function loadJSON(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v === null ? fallback : v;
  } catch { return fallback; }
}

let pantry = new Set(loadJSON("pp-pantry", []));
let favorites = new Set(loadJSON("pp-favorites", []));
let shopping = loadJSON("pp-shopping", []);
let filters = { query: "", spicy: "all", under30: false, vegOnly: false, favsOnly: false, sort: "match" };
let openRecipeId = null;

function save() {
  try {
    localStorage.setItem("pp-pantry", JSON.stringify([...pantry]));
    localStorage.setItem("pp-favorites", JSON.stringify([...favorites]));
    localStorage.setItem("pp-shopping", JSON.stringify(shopping));
  } catch { /* strict private mode: keep working in memory */ }
}

// ---------- Filters ----------
function recipeMatchesFilters(recipe, info) {
  if (filters.spicy === "yes" && !recipe.spicy) return false;
  if (filters.spicy === "no" && recipe.spicy) return false;
  if (filters.under30 && recipe.time >= 30) return false;
  if (filters.vegOnly && !recipe.vegetarian) return false;
  if (filters.favsOnly && !favorites.has(recipe.id)) return false;
  if (filters.query) {
    const q = filters.query.toLowerCase();
    const hay = (recipe.name + " " + recipe.desc + " " + recipe.ingredients.map(i => i.name).join(" ")).toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function sortScored(scored) {
  const sorters = {
    match: (a, b) => b.info.pct - a.info.pct || a.info.missing.length - b.info.missing.length || a.r.time - b.r.time,
    quick: (a, b) => a.r.time - b.r.time,
    az: (a, b) => a.r.name.localeCompare(b.r.name),
  };
  scored.sort(sorters[filters.sort] || sorters.match);
  return scored;
}

// ---------- Pantry UI ----------
function renderPantry() {
  const box = $("#pantry-chips");
  box.innerHTML = "";
  if (pantry.size === 0) {
    box.innerHTML = `<p class="hint">Your pantry is still empty. Add ingredients below — the Phantom will find what you can cook.</p>`;
  }
  [...pantry].sort().forEach(key => {
    const chip = document.createElement("button");
    chip.className = "chip chip-in";
    chip.type = "button";
    chip.innerHTML = `${labelFor(key)} <span aria-hidden="true">×</span>`;
    chip.title = "Remove from pantry";
    chip.onclick = () => { pantry.delete(key); save(); renderAll(); };
    box.appendChild(chip);
  });
  $("#pantry-count").textContent = pantry.size;
  $("#clear-pantry").disabled = pantry.size === 0;
}

function renderQuickAdd() {
  const box = $("#quick-add");
  box.innerHTML = "";
  PANTRY_AISLES.forEach(aisle => {
    const group = document.createElement("div");
    group.className = "aisle";
    group.innerHTML = `<h3>${aisle.name}</h3>`;
    const row = document.createElement("div");
    row.className = "chip-row";
    aisle.items.forEach(key => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (pantry.has(key) ? " chip-in" : "");
      b.textContent = (pantry.has(key) ? "✓ " : "+ ") + labelFor(key);
      b.onclick = () => {
        if (pantry.has(key)) pantry.delete(key); else pantry.add(key);
        save(); renderAll();
      };
      row.appendChild(b);
    });
    group.appendChild(row);
    box.appendChild(group);
  });
}

// ---------- Recipe UI ----------
function recipeCard(recipe) {
  const info = matchInfo(recipe);
  const card = document.createElement("article");
  card.className = "card";
  card.tabIndex = 0;
  const badges = [];
  if (recipe.spicy) badges.push(`<span class="badge badge-spicy">🌶 Spicy</span>`);
  if (recipe.vegetarian) badges.push(`<span class="badge badge-diet">🥬 Vegetarian</span>`);
  const pctClass = info.pct === 100 ? "pct-full" : info.pct >= 60 ? "pct-good" : "pct-low";
  const missingShown = info.missing.slice(0, 3).map(i =>
    i.essential ? `<b>${i.name}</b>` : i.name).join(", ");
  card.innerHTML = `
    <div class="card-top">
      <span class="match ${pctClass}">${info.pct}% match</span>
      <button class="fav ${favorites.has(recipe.id) ? "fav-on" : ""}" type="button" aria-label="Toggle favorite" title="Save to favorites">${favorites.has(recipe.id) ? "♥" : "♡"}</button>
    </div>
    <h3>${recipe.name}</h3>
    <p class="tagline">${recipe.desc}</p>
    <p class="meta">⏱ ${recipe.time} min &nbsp;·&nbsp; ${recipe.difficulty} &nbsp;·&nbsp; ${recipe.servings} servings</p>
    <p class="have-line">${info.have.length}/${recipe.ingredients.length} ingredients in your pantry${info.missing.length ? ` · missing: ${missingShown}${info.missing.length > 3 ? "…" : ""}` : " — you have everything!"}</p>
    <div class="card-foot">${badges.join("")}
      <button class="btn btn-small" type="button">View recipe →</button>
    </div>`;
  card.querySelector(".fav").onclick = (e) => {
    e.stopPropagation();
    if (favorites.has(recipe.id)) favorites.delete(recipe.id); else favorites.add(recipe.id);
    save(); renderAll();
  };
  card.onclick = () => openRecipe(recipe.id);
  card.onkeydown = (e) => { if (e.key === "Enter") openRecipe(recipe.id); };
  return card;
}

function renderRecipes() {
  const list = $("#recipe-list");
  const scored = sortScored(RECIPES.map(r => ({ r, info: matchInfo(r) }))
    .filter(({ r, info }) => recipeMatchesFilters(r, info)));
  list.innerHTML = "";
  $("#result-count").textContent = `${scored.length} recipe${scored.length === 1 ? "" : "s"} found`;
  if (scored.length === 0) {
    list.innerHTML = `<div class="empty">
      <div class="ghost-big">👻</div>
      <h3>No recipes match yet…</h3>
      <p>Try loosening the filters, add ingredients to your pantry, or clear the search.</p>
      <button class="btn" type="button" id="reset-filters">Clear all filters</button>
    </div>`;
    $("#reset-filters").onclick = resetFilters;
    return;
  }
  scored.forEach(({ r }) => list.appendChild(recipeCard(r)));
  const full = RECIPES.filter(r => matchInfo(r).pct === 100).length;
  $("#cookable-count").textContent = pantry.size === 0
    ? "Add ingredients to see what you can cook right now."
    : `${full} recipe${full === 1 ? "" : "s"} fully cookable with your pantry.`;
}

// ---------- Recipe modal ----------
function openRecipe(id) {
  const recipe = RECIPES.find(r => r.id === id);
  if (!recipe) return;
  openRecipeId = id;
  const info = matchInfo(recipe);
  const totalEssential = recipe.ingredients.filter(i => i.essential).length;
  const haveEssential = totalEssential - info.missingEssential.length;
  $("#modal-title").textContent = recipe.name;
  $("#modal-tagline").textContent = recipe.desc;
  $("#modal-meta").textContent = `⏱ ${recipe.time} min · ${recipe.difficulty} · ${recipe.servings} servings${recipe.spicy ? " · 🌶 Spicy" : ""}${recipe.vegetarian ? " · 🥬 Vegetarian" : ""}`;
  $("#modal-match").textContent = `${info.pct}% match — you have ${haveEssential} of ${totalEssential} essential ingredients`;
  $("#modal-match").className = "modal-match " + (info.pct === 100 ? "pct-full" : info.pct >= 60 ? "pct-good" : "pct-low");
  $("#modal-ingredients").innerHTML = recipe.ingredients.map(i => {
    const owned = pantryOwns(pantry, i.name);
    return `
    <li class="${owned ? "have" : "missing"}">
      <span class="ing-mark">${owned ? "✓" : "○"}</span>
      <span><strong>${labelFor(i.name)}</strong> — ${i.amount}${i.essential ? " · essential" : ""}</span>
    </li>`;
  }).join("");
  $("#modal-steps").innerHTML = recipe.steps.map(s => `<li>${s}</li>`).join("");
  const missing = info.missing;
  const shopBtn = $("#add-missing");
  shopBtn.disabled = missing.length === 0;
  shopBtn.textContent = missing.length === 0
    ? "You have everything — happy cooking! 🎃"
    : `Add ${missing.length} missing ingredient${missing.length === 1 ? "" : "s"} to shopping list`;
  const favBtn = $("#modal-fav");
  favBtn.textContent = favorites.has(recipe.id) ? "♥ Saved to favorites" : "♡ Save to favorites";
  const shareBtn = $("#share-recipe");
  shareBtn.textContent = "🔗 Share recipe";
  $("#modal").classList.add("open");
  $("#modal").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeRecipe() {
  $("#modal").classList.remove("open");
  $("#modal").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  openRecipeId = null;
}

function recipeShareText(recipe) {
  const lines = [];
  lines.push(`🍲 ${recipe.name} — from Pantry Phantom`);
  lines.push(recipe.desc);
  lines.push(`⏱ ${recipe.time} min · ${recipe.difficulty} · ${recipe.servings} servings`);
  lines.push("");
  lines.push("Ingredients:");
  recipe.ingredients.forEach(i => lines.push(`- ${labelFor(i.name)} — ${i.amount}`));
  lines.push("");
  lines.push("Method:");
  recipe.steps.forEach((s, idx) => lines.push(`${idx + 1}. ${s}`));
  return lines.join("\n");
}

// ---------- Shopping list ----------
function renderShopping() {
  const box = $("#shopping-list");
  $("#shopping-count").textContent = shopping.length;
  if (shopping.length === 0) {
    box.innerHTML = `<p class="hint">Nothing here yet. Open a recipe and add its missing ingredients.</p>`;
    $("#copy-shopping").disabled = true;
    $("#clear-shopping").disabled = true;
    return;
  }
  box.innerHTML = "";
  shopping.forEach((item, idx) => {
    const li = document.createElement("li");
    li.innerHTML = `<label><input type="checkbox" ${item.done ? "checked" : ""}> <span>${item.label}</span></label>
      <button type="button" aria-label="Remove">×</button>`;
    li.querySelector("input").onchange = (e) => { shopping[idx].done = e.target.checked; save(); renderShopping(); };
    li.querySelector("button").onclick = () => { shopping.splice(idx, 1); save(); renderShopping(); };
    box.appendChild(li);
  });
  $("#copy-shopping").disabled = false;
  $("#clear-shopping").disabled = false;
}

// ---------- Filters / misc ----------
function resetFilters() {
  filters = { query: "", spicy: "all", under30: false, vegOnly: false, favsOnly: false, sort: "match" };
  $("#search").value = "";
  $("#spicy").value = "all";
  $("#under30").checked = false;
  $("#veg-only").checked = false;
  $("#favs-only").checked = false;
  $("#sort").value = "match";
  renderAll();
}

function renderAll() {
  renderPantry();
  renderQuickAdd();
  renderRecipes();
  renderShopping();
}

function init() {
  // Add-ingredient form
  $("#add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#add-input");
    const key = normalizeName(input.value);
    if (!key) return;
    pantry.add(key);
    input.value = "";
    save(); renderAll();
    input.focus();
  });
  // Type-ahead suggestions from known ingredient names
  $("#add-input").addEventListener("input", (e) => {
    const q = normalizeName(e.target.value);
    const sug = $("#suggestions");
    sug.innerHTML = "";
    if (q.length < 2) return;
    ALL_INGREDIENT_NAMES.filter(k => k.includes(q) && !pantry.has(k)).slice(0, 6)
      .forEach(k => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = labelFor(k);
        b.onclick = () => { pantry.add(k); save(); renderAll(); $("#add-input").value = ""; sug.innerHTML = ""; };
        sug.appendChild(b);
      });
  });
  $("#clear-pantry").onclick = () => { pantry.clear(); save(); renderAll(); };
  $("#demo-pantry").onclick = () => {
    ["white rice", "egg", "shallot", "garlic", "sweet soy sauce", "red chili", "cooking oil", "salt", "water", "chicken", "tempeh", "carrot", "cabbage", "tomato", "coconut milk", "bay leaf", "lemongrass"].forEach(k => pantry.add(k));
    save(); renderAll();
    $("#recipes").scrollIntoView({ behavior: "smooth" });
  };

  // Filters
  $("#search").addEventListener("input", (e) => { filters.query = e.target.value; renderRecipes(); });
  $("#spicy").addEventListener("change", (e) => { filters.spicy = e.target.value; renderRecipes(); });
  $("#under30").addEventListener("change", (e) => { filters.under30 = e.target.checked; renderRecipes(); });
  $("#veg-only").addEventListener("change", (e) => { filters.vegOnly = e.target.checked; renderRecipes(); });
  $("#favs-only").addEventListener("change", (e) => { filters.favsOnly = e.target.checked; renderRecipes(); });
  $("#sort").addEventListener("change", (e) => { filters.sort = e.target.value; renderRecipes(); });
  $("#reset-all").onclick = resetFilters;

  // Cook tonight — best-matching recipe (ties: fewest missing ingredients, then fastest)
  $("#cook-tonight").onclick = () => {
    const scored = sortScored(RECIPES.map(r => ({ r, info: matchInfo(r) }))
      .filter(({ r, info }) => recipeMatchesFilters(r, info)));
    const pool = scored.length ? scored : sortScored(RECIPES.map(r => ({ r, info: matchInfo(r) })));
    if (!pool.length) return;
    openRecipe(pool[0].r.id);
    $("#recipes").scrollIntoView({ behavior: "smooth" });
  };

  // Summon a recipe — random, preferring matches >= 60%
  $("#summon").onclick = () => {
    const scored = RECIPES.map(r => ({ r, info: matchInfo(r) }));
    const good = scored.filter(s => s.info.pct >= 60);
    const pool = good.length ? good : scored;
    const pick = pool[Math.floor(Math.random() * pool.length)].r;
    openRecipe(pick.id);
  };

  // Modal
  $("#modal-close").onclick = closeRecipe;
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeRecipe(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeRecipe(); });
  $("#add-missing").onclick = () => {
    const recipe = RECIPES.find(r => r.id === openRecipeId);
    if (!recipe) return;
    matchInfo(recipe).missing.forEach(i => {
      const label = `${labelFor(i.name)} — ${i.amount}`;
      if (!shopping.some(s => s.label === label)) shopping.push({ label, done: false });
    });
    save(); renderShopping(); renderRecipes();
    $("#add-missing").textContent = "Added to shopping list ✓";
    $("#add-missing").disabled = true;
  };
  $("#modal-fav").onclick = () => {
    if (!openRecipeId) return;
    if (favorites.has(openRecipeId)) favorites.delete(openRecipeId); else favorites.add(openRecipeId);
    save(); renderAll(); openRecipe(openRecipeId);
  };
  $("#share-recipe").onclick = async () => {
    const recipe = RECIPES.find(r => r.id === openRecipeId);
    if (!recipe) return;
    const text = recipeShareText(recipe);
    const btn = $("#share-recipe");
    if (navigator.share) {
      try { await navigator.share({ title: recipe.name, text }); return; }
      catch { /* user cancelled — don't fall back to clipboard */ return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Copied ✓";
      setTimeout(() => { btn.textContent = "🔗 Share recipe"; }, 1500);
    } catch { btn.textContent = "Failed to copy"; }
  };

  // Shopping list actions
  $("#copy-shopping").onclick = async () => {
    const text = "Shopping list — Pantry Phantom\n" + shopping.map(s => `${s.done ? "[x]" : "[ ]"} ${s.label}`).join("\n");
    try { await navigator.clipboard.writeText(text); $("#copy-shopping").textContent = "Copied ✓"; setTimeout(() => $("#copy-shopping").textContent = "Copy list", 1500); }
    catch { $("#copy-shopping").textContent = "Failed to copy"; }
  };
  $("#clear-shopping").onclick = () => { shopping = []; save(); renderShopping(); };

  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
