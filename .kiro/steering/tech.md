# Tech Steering — Pantry Phantom

## Stack
- HTML5 + CSS3 + JavaScript (ES2020) murni. Tanpa framework, tanpa build step,
  tanpa dependensi npm, tanpa backend.
- Data resep sebagai file JS (`data/recipes.js`, `const RECIPES`) — bukan JSON
  via fetch, supaya aplikasi tetap jalan saat dibuka lewat `file://` maupun
  hosting statis.
- localStorage hanya untuk favorit (`pp-favorites`) dan daftar belanja
  (`pp-shopping`).

## Aturan teknologi
1. **Tanpa build step.** File yang ada di repo adalah file yang di-deploy.
   Kalau butuh perubahan, ubah file sumbernya langsung.
2. **Tanpa CDN wajib.** Tidak ada font/script eksternal yang kalau gagal
   membuat aplikasi rusak. (Tidak ada CDN sama sekali di v1.)
3. **Satu sumber kebenaran data.** Semua resep hanya di `data/recipes.js`.
   Jangan menduplikasi daftar resep di `app.js` atau HTML.
4. **Fungsi murni untuk pencocokan.** `matchRecipe(recipe, pantry)` tidak
   menyentuh DOM dan tidak mengubah state — bisa diuji lewat Node tanpa browser.
5. **Normalisasi terpusat.** Semua perbandingan nama bahan lewat
   `normalizeName()` + `ALIASES` di `app.js`. Jangan membandingkan string
   bahan mentah di tempat lain.
6. **Aksesibilitas.** Semua kontrol interaktif adalah elemen `<button>` /
   `<input>` asli dengan label. Warna bukan satu-satunya penanda status
   (ikon ✓/✗ + teks menyertainya).
7. **Performa.** 26 resep dirender sekaligus tanpa pagination; filter
   berjalan di memori (tanpa debounce yang terasa lambat).

## Lingkungan verifikasi (VM ini)
- Node v24 + Python 3.12 tersedia. Chromium tersedia lewat cache Playwright
  (`~/.cache/ms-playwright/`); modul `playwright` Python TIDAK terpasang —
  verifikasi browser memakai binary headless shell langsung atau Playwright
  via Node bila tersedia.
- Jangan memakai `/tmp` untuk file penting (dihapus saat VM restart).
