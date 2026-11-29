# Design — Pantry Phantom

> Status: DRAFT v1 (30 Nov 00:10 WIB). Menjelaskan arsitektur yang benar-benar dibangun.

## 1. Arsitektur
Aplikasi web statis satu halaman (SPA tanpa router):
- `index.html` — struktur + pemuatan script.
- `style.css` — seluruh gaya (tema Halloween gelap, responsif).
- `app.js` — seluruh logika (state, pencocokan, filter, favorit, daftar belanja).
- `data/recipes.js` — `const RECIPES = [...]` (26 resep, tanpa fetch agar tidak
  kena masalah CORS saat dibuka via `file://` maupun hosting statis).
- Tidak ada dependensi eksternal, tidak ada build step, tidak ada backend.

## 2. Model data

```js
Recipe {
  id: string,            // slug unik, mis. "nasi-goreng"
  name: string,
  desc: string,          // satu kalimat
  time: number,          // menit
  servings: number,
  difficulty: "Mudah" | "Sedang" | "Sulit",
  spicy: boolean,
  vegetarian: boolean,
  tags: string[],
  ingredients: Ingredient[],
  steps: string[]        // langkah bernomor, >= 4
}
Ingredient {
  name: string,          // ejaan kanonis, huruf kecil
  amount: string,        // takaran, mis. "2 siung", "secukupnya"
  essential: boolean,    // wajib; tanpanya bukan lagi masakan itu
  category: "sayur" | "protein" | "bumbu" | "karbo" | "lainnya"
}
```

## 3. Mesin pencocokan (`matchRecipe(recipe, pantry)`)
1. Normalisasi: huruf kecil, trim, runtuhkan spasi ganda.
2. Alias: peta kecil (`nasi` → `nasi putih`, `mie` → `mie telur`,
   `ayam` → `daging ayam`, `daging` → `daging sapi`, `santan` → `santan kelapa`,
   `kecap` → `kecap manis`, `gula` → `gula pasir`, `tomat` → `tomat merah`).
   Alias hanya dipakai bila nama bahan persis sama dengan kunci alias.
3. `owns(ingredient)`: nama ternormalisasi + alias == nama bahan, ATAU salah
   satu mengandung yang lain (substring, panjang minimal 3 karakter).
   Contoh: pantry "nasi" cocok dengan bahan "nasi putih"; pantry "bawang"
   cocok dengan "bawang merah" dan "bawang putih".
4. Skor = `round(100 * essentialDimiliki / totalEssential)`. Bila
   `totalEssential == 0`, penyebut = semua bahan.
5. Hasil per resep: `{ recipe, score, owned: [], missingEssential: [],
   missingOptional: [] }`.
6. Urutan: skor turun → jumlah bahan kurang naik → waktu naik.

Rasional: substring dua arah membuat input pengguna yang singkat ("ayam",
"nasi", "tempe") tetap berguna, sementara `essential` menjaga skor tetap jujur
— resep yang butuh 10 bahan tidak bisa 100% hanya karena pengguna punya telur.

## 4. State (di memori + localStorage)
- `pantry: Set<string>` — bahan milik pengguna (sesi ini saja; tidak disimpan).
- `favorites: string[]` — localStorage key `pp-favorites`.
- `shopping: {name, amount, done}[]` — localStorage key `pp-shopping`.
- `filters: { maxTime30: bool, spicy: 'all'|'yes'|'no', vegetarianOnly: bool,
  favoritesOnly: bool }`.
- `selectedRecipeId: string | null` — modal detail yang terbuka.

## 5. Layout (mobile-first)
- Header: logo hantu (SVG inline) + "Pantry Phantom" + tagline Inggris
  "Find recipes from what's in your kitchen." + subjudul Indonesia.
- Seksi 1 — "Isi dapurmu": input teks + tombol tambah; chip bahan pilihan;
  tombol "Hapus semua"; chip cepat per kategori (accordion per kategori).
- Seksi 2 — toolbar hasil: jumlah resep cocok, tombol "Masak malam ini",
  filter (waktu <30 mnt, pedas, vegetarian, favorit), reset filter.
- Seksi 3 — grid kartu resep (1 kolom HP, 2 kolom tablet, 3 kolom desktop).
  Kartu: nama, skor % (bar + angka), waktu/porsi/kesulitan, ikon pedas/
  vegetarian, bahan dimiliki (hijau) vs kurang (oranye, essential tebal),
  tombol "Lihat resep" + hati favorit.
- Modal detail: bahan lengkap (dimiliki ✓ / kurang ✗ + takaran),
  langkah bernomor, tombol "Tambah bahan kurang ke daftar belanja" + "Bagikan".
- Panel daftar belanja: daftar item + checkbox + hapus per item, tombol
  salin + kosongkan. Muncul sebagai seksi di bawah hasil (dan badge jumlah
  di toolbar).
- Footer: "Dibuat untuk Kiroween 2026" + tautan repo.

## 6. Tema visual
- Latar: `#0d0a14` (ungu-hitam) → `#171226` gradien halus; kartu `#1f1830`
  dengan border `#2e2547`.
- Aksen: labu `#ff7a1a` (utama), `#ffa940` (sorot), hijau `#7dd87d` untuk
  "dimiliki", oranye-merah untuk "kurang".
- Teks: `#f5f1e8` utama, `#b8aec9` sekunder.
- Hantu: SVG inline halus (bukan emoji) di header + hantu kecil melayang
  (animasi CSS lambat, `prefers-reduced-motion` mematikan animasi).
- Font: system stack (tanpa webfont eksternal agar muat cepat offline).
- Radius kartu 16px, bayangan lembut, fokus keyboard ber-outline oranye.

## 7. Penanganan error & kasus tepi
- Input kosong / hanya spasi → diabaikan, tanpa pesan error yang mengganggu.
- Bahan duplikat → tidak ditambahkan dua kali.
- Semua filter aktif tapi tidak ada hasil → pesan "Tidak ada resep yang cocok,
  coba longgarkan filter" + tombol reset.
- localStorage tidak tersedia (mode privat ketat) → fitur tetap jalan di memori,
  disimpan gagal secara diam-diam (try/catch).
- Web Share API tidak ada → fallback salin ke clipboard + toast konfirmasi.

## 8. Penyimpangan dari desain awal (dicatat 30 Nov 2026)
- **Dapur ikut persisten.** §4 menulis pantry hanya sesi ini; implementasi
  menyimpan pantry juga di localStorage (`pp-pantry`), dipertahankan dari
  basis 18 Nov karena UX lebih baik (dapur tetap ada sesudah reload).
- **"Panggil resep" dipertahankan** sebagai tambahan di samping "Masak malam
  ini" (sudah berfungsi di basis 18 Nov, teruji ulang).
- **Tanpa webfont.** §6 awal mengizinkan font eksternal opsional; implementasi
  akhir memakai system stack tebal untuk judul (tanpa CDN sama sekali).
- **Basis implementasi.** Struktur HTML/CSS, pola state/render, dan harness
  uji memakai ulang build 18 Nov 2026 yang sudah terverifikasi; adaptasi
  ke brief 30 Nov (data, bahasa, pencocokan, filter, tombol baru) diuji
  ulang dari nol — lihat `STATUS.md` dan `tasks.md`.
