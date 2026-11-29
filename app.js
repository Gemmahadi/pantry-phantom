// Pantry Phantom — logika aplikasi. Tanpa build step, tanpa backend, tanpa dependensi.
// Dapur, favorit, dan daftar belanja tersimpan di localStorage; resep dari data/recipes.js.
// Fungsi pencocokan (normalizeName, ALIASES, ownsIngredient, matchInfo) adalah
// fungsi murni — tidak menyentuh DOM — sehingga bisa diuji lewat Node
// (lihat tools/test-matching.js, yang mencerminkan fungsi-fungsi ini).

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- Normalisasi & pencocokan ----------
function normalizeName(s) {
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}

// Alias singkat: kata yang biasa diketik pengguna -> nama bahan kanonis di resep.
const ALIASES = {
  "nasi": "nasi putih",
  "mie": "mie telur",
  "santan kara": "santan",
  "gula": "gula pasir",
  "kecap": "kecap manis",
  "cabai": "cabai merah",
  "bawang": "bawang merah",
};

// Apakah satu bahan dapur (pantryItem, sudah ternormalisasi) memenuhi
// satu bahan resep (ingredientName)? Cocok bila sama persis, sama sesudah
// alias, atau salah satu mengandung yang lain (substring, min. 3 karakter).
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

// Skor = bahan WAJIB (essential) yang dimiliki / total bahan wajib x 100%.
// Bila resep tidak punya bahan wajib, penyebutnya semua bahan.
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

// ---------- Chip cepat (bahan dapur Indonesia, nama kanonis sesuai data resep) ----------
const PANTRY_AISLES = [
  { name: "Karbo", items: ["nasi putih", "beras", "mie telur", "kentang", "soun"] },
  { name: "Protein", items: ["telur", "telur rebus", "ayam", "daging sapi", "buntut sapi", "tempe", "tahu", "bakso"] },
  { name: "Sayur", items: ["wortel", "kol", "bayam", "kangkung", "tomat", "jagung manis", "kacang panjang", "labu siam", "tauge", "buncis", "kembang kol", "sawi hijau", "seledri", "daun bawang"] },
  { name: "Bumbu", items: ["bawang merah", "bawang putih", "cabai merah", "cabai rawit", "kecap manis", "kecap asin", "saus tiram", "garam", "gula pasir", "gula merah", "minyak goreng", "santan", "serai", "daun salam", "daun jeruk", "jahe", "kunyit", "lengkuas", "ketumbar", "kemiri", "asam jawa", "pala"] },
  { name: "Lainnya", items: ["air", "tepung terigu", "kelapa parut", "daun pisang", "kerupuk"] },
];

// Semua nama bahan unik dari data resep (untuk saran ketik).
const ALL_INGREDIENT_NAMES = [...new Set(RECIPES.flatMap(r => r.ingredients.map(i => normalizeName(i.name))))].sort();

function labelFor(name) {
  return name.replace(/\b\w/g, c => c.toUpperCase());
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
  } catch { /* mode privat ketat: tetap jalan di memori */ }
}

// ---------- Filter ----------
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

// ---------- UI dapur ----------
function renderPantry() {
  const box = $("#pantry-chips");
  box.innerHTML = "";
  if (pantry.size === 0) {
    box.innerHTML = `<p class="hint">Dapurmu masih kosong. Tambahkan bahan di bawah — Phantom akan menemukan yang bisa kamu masak.</p>`;
  }
  [...pantry].sort().forEach(key => {
    const chip = document.createElement("button");
    chip.className = "chip chip-in";
    chip.type = "button";
    chip.innerHTML = `${labelFor(key)} <span aria-hidden="true">×</span>`;
    chip.title = "Hapus dari dapur";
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

// ---------- UI resep ----------
function recipeCard(recipe) {
  const info = matchInfo(recipe);
  const card = document.createElement("article");
  card.className = "card";
  card.tabIndex = 0;
  const badges = [];
  if (recipe.spicy) badges.push(`<span class="badge badge-spicy">🌶 Pedas</span>`);
  if (recipe.vegetarian) badges.push(`<span class="badge badge-diet">🥬 Vegetarian</span>`);
  const pctClass = info.pct === 100 ? "pct-full" : info.pct >= 60 ? "pct-good" : "pct-low";
  const missingShown = info.missing.slice(0, 3).map(i =>
    i.essential ? `<b>${i.name}</b>` : i.name).join(", ");
  card.innerHTML = `
    <div class="card-top">
      <span class="match ${pctClass}">${info.pct}% cocok</span>
      <button class="fav ${favorites.has(recipe.id) ? "fav-on" : ""}" type="button" aria-label="Ubah favorit" title="Simpan ke favorit">${favorites.has(recipe.id) ? "♥" : "♡"}</button>
    </div>
    <h3>${recipe.name}</h3>
    <p class="tagline">${recipe.desc}</p>
    <p class="meta">⏱ ${recipe.time} mnt &nbsp;·&nbsp; ${recipe.difficulty} &nbsp;·&nbsp; ${recipe.servings} porsi</p>
    <p class="have-line">${info.have.length}/${recipe.ingredients.length} bahan ada di dapurmu${info.missing.length ? ` · kurang: ${missingShown}${info.missing.length > 3 ? "…" : ""}` : " — kamu punya semuanya!"}</p>
    <div class="card-foot">${badges.join("")}
      <button class="btn btn-small" type="button">Lihat resep →</button>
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
  $("#result-count").textContent = `${scored.length} resep ditemukan`;
  if (scored.length === 0) {
    list.innerHTML = `<div class="empty">
      <div class="ghost-big">👻</div>
      <h3>Belum ada resep yang cocok…</h3>
      <p>Coba longgarkan filter, tambah bahan ke dapur, atau hapus pencarian.</p>
      <button class="btn" type="button" id="reset-filters">Hapus semua filter</button>
    </div>`;
    $("#reset-filters").onclick = resetFilters;
    return;
  }
  scored.forEach(({ r }) => list.appendChild(recipeCard(r)));
  const full = RECIPES.filter(r => matchInfo(r).pct === 100).length;
  $("#cookable-count").textContent = pantry.size === 0
    ? "Masukkan bahan untuk melihat apa yang bisa kamu masak sekarang."
    : `${full} resep bisa dimasak penuh dengan dapurmu.`;
}

// ---------- Modal resep ----------
function openRecipe(id) {
  const recipe = RECIPES.find(r => r.id === id);
  if (!recipe) return;
  openRecipeId = id;
  const info = matchInfo(recipe);
  const totalEssential = recipe.ingredients.filter(i => i.essential).length;
  const haveEssential = totalEssential - info.missingEssential.length;
  $("#modal-title").textContent = recipe.name;
  $("#modal-tagline").textContent = recipe.desc;
  $("#modal-meta").textContent = `⏱ ${recipe.time} mnt · ${recipe.difficulty} · ${recipe.servings} porsi${recipe.spicy ? " · 🌶 Pedas" : ""}${recipe.vegetarian ? " · 🥬 Vegetarian" : ""}`;
  $("#modal-match").textContent = `${info.pct}% cocok — kamu punya ${haveEssential} dari ${totalEssential} bahan wajib`;
  $("#modal-match").className = "modal-match " + (info.pct === 100 ? "pct-full" : info.pct >= 60 ? "pct-good" : "pct-low");
  $("#modal-ingredients").innerHTML = recipe.ingredients.map(i => {
    const owned = pantryOwns(pantry, i.name);
    return `
    <li class="${owned ? "have" : "missing"}">
      <span class="ing-mark">${owned ? "✓" : "○"}</span>
      <span><strong>${labelFor(i.name)}</strong> — ${i.amount}${i.essential ? " · wajib" : ""}</span>
    </li>`;
  }).join("");
  $("#modal-steps").innerHTML = recipe.steps.map(s => `<li>${s}</li>`).join("");
  const missing = info.missing;
  const shopBtn = $("#add-missing");
  shopBtn.disabled = missing.length === 0;
  shopBtn.textContent = missing.length === 0
    ? "Kamu punya semuanya — selamat memasak! 🎃"
    : `Tambah ${missing.length} bahan yang kurang ke daftar belanja`;
  const favBtn = $("#modal-fav");
  favBtn.textContent = favorites.has(recipe.id) ? "♥ Tersimpan di favorit" : "♡ Simpan ke favorit";
  const shareBtn = $("#share-recipe");
  shareBtn.textContent = "🔗 Bagikan resep";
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
  lines.push(`🍲 ${recipe.name} — dari Pantry Phantom`);
  lines.push(recipe.desc);
  lines.push(`⏱ ${recipe.time} mnt · ${recipe.difficulty} · ${recipe.servings} porsi`);
  lines.push("");
  lines.push("Bahan:");
  recipe.ingredients.forEach(i => lines.push(`- ${labelFor(i.name)} — ${i.amount}`));
  lines.push("");
  lines.push("Cara membuat:");
  recipe.steps.forEach((s, idx) => lines.push(`${idx + 1}. ${s}`));
  return lines.join("\n");
}

// ---------- Daftar belanja ----------
function renderShopping() {
  const box = $("#shopping-list");
  $("#shopping-count").textContent = shopping.length;
  if (shopping.length === 0) {
    box.innerHTML = `<p class="hint">Belum ada isinya. Buka resep lalu tambah bahan yang kurang.</p>`;
    $("#copy-shopping").disabled = true;
    $("#clear-shopping").disabled = true;
    return;
  }
  box.innerHTML = "";
  shopping.forEach((item, idx) => {
    const li = document.createElement("li");
    li.innerHTML = `<label><input type="checkbox" ${item.done ? "checked" : ""}> <span>${item.label}</span></label>
      <button type="button" aria-label="Hapus">×</button>`;
    li.querySelector("input").onchange = (e) => { shopping[idx].done = e.target.checked; save(); renderShopping(); };
    li.querySelector("button").onclick = () => { shopping.splice(idx, 1); save(); renderShopping(); };
    box.appendChild(li);
  });
  $("#copy-shopping").disabled = false;
  $("#clear-shopping").disabled = false;
}

// ---------- Filter / lain-lain ----------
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
  // Form tambah bahan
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
  // Saran ketik dari nama bahan yang dikenal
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
    ["nasi putih", "telur", "bawang merah", "bawang putih", "kecap manis", "cabai merah", "minyak goreng", "garam", "air", "ayam", "tempe", "wortel", "kol", "tomat", "santan", "daun salam", "serai"].forEach(k => pantry.add(k));
    save(); renderAll();
    $("#recipes").scrollIntoView({ behavior: "smooth" });
  };

  // Filter
  $("#search").addEventListener("input", (e) => { filters.query = e.target.value; renderRecipes(); });
  $("#spicy").addEventListener("change", (e) => { filters.spicy = e.target.value; renderRecipes(); });
  $("#under30").addEventListener("change", (e) => { filters.under30 = e.target.checked; renderRecipes(); });
  $("#veg-only").addEventListener("change", (e) => { filters.vegOnly = e.target.checked; renderRecipes(); });
  $("#favs-only").addEventListener("change", (e) => { filters.favsOnly = e.target.checked; renderRecipes(); });
  $("#sort").addEventListener("change", (e) => { filters.sort = e.target.value; renderRecipes(); });
  $("#reset-all").onclick = resetFilters;

  // Masak malam ini — resep dengan kecocokan tertinggi (seri: paling sedikit bahan kurang, lalu tercepat)
  $("#cook-tonight").onclick = () => {
    const scored = sortScored(RECIPES.map(r => ({ r, info: matchInfo(r) }))
      .filter(({ r, info }) => recipeMatchesFilters(r, info)));
    const pool = scored.length ? scored : sortScored(RECIPES.map(r => ({ r, info: matchInfo(r) })));
    if (!pool.length) return;
    openRecipe(pool[0].r.id);
    $("#recipes").scrollIntoView({ behavior: "smooth" });
  };

  // Panggil resep — acak, diutamakan yang kecocokannya >= 60%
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
    $("#add-missing").textContent = "Sudah masuk daftar belanja ✓";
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
      catch { /* pengguna membatalkan — jangan fallback ke clipboard */ return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Disalin ✓";
      setTimeout(() => { btn.textContent = "🔗 Bagikan resep"; }, 1500);
    } catch { btn.textContent = "Gagal menyalin"; }
  };

  // Aksi daftar belanja
  $("#copy-shopping").onclick = async () => {
    const text = "Daftar belanja — Pantry Phantom\n" + shopping.map(s => `${s.done ? "[x]" : "[ ]"} ${s.label}`).join("\n");
    try { await navigator.clipboard.writeText(text); $("#copy-shopping").textContent = "Disalin ✓"; setTimeout(() => $("#copy-shopping").textContent = "Salin daftar", 1500); }
    catch { $("#copy-shopping").textContent = "Gagal menyalin"; }
  };
  $("#clear-shopping").onclick = () => { shopping = []; save(); renderShopping(); };

  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
