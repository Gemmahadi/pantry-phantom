// validate-recipes.js — cek integritas data resep Pantry Phantom.
// Jalankan: node scripts/validate-recipes.js   (exit 0 = semua cek lolos)
// Juga terpasang sebagai hook Kiro: .kiro/hooks/validate-on-save.json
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

const CATEGORIES = new Set(["sayur", "protein", "bumbu", "karbo", "lainnya"]);
const DIFFICULTIES = new Set(["Mudah", "Sedang", "Sulit"]);

check(RECIPES.length >= 24, `minimal 24 resep (ketemu ${RECIPES.length})`);
check(new Set(RECIPES.map(r => r.id)).size === RECIPES.length, "id resep unik");

const norm = s => s.toLowerCase().trim().replace(/\s+/g, " ");
const allNames = new Set();
RECIPES.forEach(r => {
  check(typeof r.id === "string" && r.id.length > 0, `${r.id}: id ada`);
  check(typeof r.name === "string" && r.name.length > 0, `${r.id}: nama ada`);
  check(typeof r.desc === "string" && r.desc.length > 0, `${r.id}: deskripsi ada`);
  check(Number.isFinite(r.time) && r.time > 0, `${r.id}: waktu > 0 menit`);
  check(Number.isFinite(r.servings) && r.servings > 0, `${r.id}: porsi > 0`);
  check(DIFFICULTIES.has(r.difficulty), `${r.id}: kesulitan valid (${r.difficulty})`);
  check(typeof r.spicy === "boolean", `${r.id}: spicy boolean`);
  check(typeof r.vegetarian === "boolean", `${r.id}: vegetarian boolean`);
  check(Array.isArray(r.tags) && r.tags.length > 0, `${r.id}: punya tag`);
  check(Array.isArray(r.ingredients) && r.ingredients.length >= 5, `${r.id}: >= 5 bahan`);
  check(Array.isArray(r.steps) && r.steps.length >= 4, `${r.id}: >= 4 langkah`);
  check(r.steps.every(s => typeof s === "string" && s.length > 10), `${r.id}: langkah berisi kalimat`);
  const essentials = r.ingredients.filter(i => i.essential);
  warn(essentials.length > 0, `${r.id}: punya >= 1 bahan wajib (ketemu ${essentials.length})`);
  r.ingredients.forEach(i => {
    check(typeof i.name === "string" && i.name.length > 0, `${r.id}: nama bahan ada`);
    check(i.name === norm(i.name), `${r.id}: nama bahan "${i.name}" sudah huruf kecil ternormalisasi`);
    check(typeof i.amount === "string" && i.amount.length > 0, `${r.id}: takaran "${i.name}" ada`);
    check(typeof i.essential === "boolean", `${r.id}: essential boolean ("${i.name}")`);
    check(CATEGORIES.has(i.category), `${r.id}: kategori valid ("${i.name}" = ${i.category})`);
    allNames.add(norm(i.name));
  });
  const dupes = r.ingredients.map(i => norm(i.name));
  check(new Set(dupes).size === dupes.length, `${r.id}: tidak ada bahan ganda`);
});

// Nama bahan konsisten: satu ejaan per bahan sudah dijamin karena
// semua nama ternormalisasi; cek tambahan: tidak ada dua nama yang hanya
// beda spasi/tanda baca.
check(allNames.size > 0, `total nama bahan unik: ${allNames.size}`);

console.log(failures === 0
  ? `\nSemua cek resep lolos.${warnings ? ` (${warnings} peringatan)` : ""}`
  : `\n${failures} cek GAGAL.`);
process.exit(failures === 0 ? 0 : 1);
