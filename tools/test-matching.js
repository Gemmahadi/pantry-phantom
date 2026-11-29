// test-matching.js — uji logika pencocokan Pantry Phantom lewat Node (tanpa browser).
// Jalankan: node tools/test-matching.js   (exit 0 = semua skenario lolos)
// PENTING: fungsi normalizeName / ALIASES / ownsIngredient / pantryOwns /
// matchInfo di bawah ini adalah CERMIN dari fungsi yang sama di app.js.
// Bila logika di app.js berubah, samakan file ini — dan sebaliknya.
// Uji browser yang sesungguhnya ada di dev/test-app.py (Playwright + CDP).
const { RECIPES } = require("../data/recipes.js");

// ---- cermin app.js (mulai) ----
function normalizeName(s) {
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}
const ALIASES = {
  "nasi": "nasi putih",
  "mie": "mie telur",
  "santan kara": "santan",
  "gula": "gula pasir",
  "kecap": "kecap manis",
  "cabai": "cabai merah",
  "bawang": "bawang merah",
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
// ---- cermin app.js (selesai) ----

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

// Skenario 1 — bahan Nasi Goreng lengkap -> Nasi Goreng 100% di urutan atas.
const s1 = rank(["nasi putih", "telur", "bawang merah", "bawang putih", "kecap manis", "garam", "minyak goreng"]);
console.log("S1 top3:", top3(s1));
check(s1[0].r.id === "nasi-goreng" && s1[0].info.pct === 100, "S1: Nasi Goreng 100% di urutan pertama");
check(s1[0].info.missing.length === 1 && s1[0].info.missing[0].name === "cabai merah",
  "S1: Nasi Goreng hanya kurang cabai merah (opsional)");

// Skenario 2 — hanya "telur" -> resep berbahan telur muncul, tidak ada yang 100%.
const s2 = rank(["telur"]);
console.log("S2 top3:", top3(s2));
check(s2[0].info.pct < 100, "S2: tidak ada resep 100% dengan hanya telur");
check(s2.every(({ info }) => info.pct < 100), "S2: semua resep < 100%");
check(s2.slice(0, 5).some(({ r }) => r.ingredients.some(i => normalizeName(i.name).includes("telur"))),
  "S2: resep berbahan telur ada di 5 besar");

// Skenario 3 — dapur demo (17 bahan) -> minimal 2 resep 100%, Nasi Goreng di antaranya.
const s3 = rank(["nasi putih", "telur", "bawang merah", "bawang putih", "kecap manis", "cabai merah", "minyak goreng", "garam", "air", "ayam", "tempe", "wortel", "kol", "tomat", "santan", "daun salam", "serai"]);
console.log("S3 top3:", top3(s3));
const full3 = s3.filter(({ info }) => info.pct === 100);
console.log("S3 resep 100%:", full3.map(({ r }) => r.name).join(", "));
check(full3.length >= 2, `S3: >= 2 resep 100% dengan dapur demo (ketemu ${full3.length})`);
check(full3.some(({ r }) => r.id === "nasi-goreng"), "S3: Nasi Goreng 100% dengan dapur demo");
check(s3[0].info.pct === 100, "S3: urutan pertama 100%");

// Skenario 4 — dapur kosong -> semua 0%, urutan jatuh ke bahan kurang paling
// sedikit (Ayam Geprek, 7 bahan), lalu waktu tercepat.
const s4 = rank([]);
check(s4.every(({ info }) => info.pct === 0), "S4: dapur kosong -> semua 0%");
check(s4[0].r.id === "ayam-geprek" && s4[0].info.missing.length === 7,
  `S4: urutan pertama bahan paling sedikit (Ayam Geprek, 7 bahan)`);
check(s4[0].info.missing.length <= s4[1].info.missing.length, "S4: terurut naik menurut bahan kurang");

// Skenario 5 — input singkat/alias: "nasi" cocok dengan "nasi putih"; "ayam" cocok dengan "daging ayam"? (tidak ada) — cek "nasi" saja.
const s5 = rank(["nasi", "telur", "bawang merah", "bawang putih", "kecap manis", "garam", "minyak goreng"]);
check(s5[0].r.id === "nasi-goreng" && s5[0].info.pct === 100, "S5: alias 'nasi' -> 'nasi putih' tetap 100%");

// Skenario 6 — vegetarian + bahan sayur: Sayur Bayam harus 100% bila bahannya lengkap.
const s6 = rank(["bayam", "bawang merah", "bawang putih", "garam", "air"]);
const bayam = s6.find(({ r }) => r.id === "sayur-bayam");
check(bayam && bayam.info.pct === 100, "S6: Sayur Bayam 100% dengan bahan lengkap (jagung opsional)");

console.log(failures === 0 ? "\nSemua skenario pencocokan lolos." : `\n${failures} skenario GAGAL.`);
process.exit(failures === 0 ? 0 : 1);
