# 👻 Pantry Phantom

**Mau masak apa malam ini dari bahan yang sudah ada di dapur?**

Pantry Phantom adalah aplikasi web gratis, tanpa daftar, yang mencocokkan
**26 resep asli Indonesia** dengan bahan yang sudah ada di dapurmu — dengan
sentuhan Halloween. Beri tahu Phantom isi dapurmu, dan ia menunjukkan persen
kecocokan tiap resep, tepatnya bahan apa yang masih kurang, lalu mengumpulkan
bahan yang kurang itu ke daftar belanja.

Dibuat untuk **Kiroween 2026** (Costume Contest) oleh **GEMMA WORKS**.

![Pantry Phantom — grid resep](shots/02-demo-pantry.png)

## Coba

Tanpa instalasi, tanpa akun. Buka `index.html` di browser, atau jalankan
server lokal:

```bash
python3 -m http.server 8321
# buka http://localhost:8321
```

Atau deploy folder ini ke hosting statis mana pun (GitHub Pages, Netlify, nginx).

## Fitur

- 🧺 **Dapur** — ketik bahan (dengan saran langsung) atau ketuk chip cepat
  bahan dapur Indonesia per kategori (Karbo, Protein, Sayur, Bumbu, Lainnya).
  Tersimpan di browser, tetap ada sesudah reload.
- 🔍 **Pencocokan langsung** — setiap resep menampilkan persen kecocokan yang
  dihitung dari bahan WAJIB saja; resep 100% menyala hijau. Pencocokan nama
  bahan toleran (alias + substring), jadi "nasi" tetap cocok dengan
  "nasi putih".
- 🍲 **26 resep Indonesia asli** — Nasi Goreng, Soto Ayam, Rawon, Sayur Lodeh,
  Rendang, Gado-Gado, Tempe Orek, dan lainnya. Bahan + langkah yang benar,
  bukan karangan.
- 🌙 **Masak malam ini** — satu tombol membuka resep dengan kecocokan tertinggi.
- 🎛️ **Filter** — cari, pedas/tanpa pedas, di bawah 30 menit, vegetarian saja,
  favorit saja, urutkan (paling cocok / paling cepat / A–Z).
- 📖 **Detail resep** — bahan lengkap dengan takaran dan tanda wajib, langkah
  bernomor, tombol bagikan resep.
- 🛒 **Daftar belanja** — satu ketuk menambahkan bahan yang kurang dari resep;
  centang item yang sudah dibeli, salin daftar, kosongkan daftar.
- 🔮 **Panggil resep** — pilihan acak, diutamakan yang kecocokannya ≥ 60%.
- ♥ **Favorit** — tersimpan di browser.
- 🕷️ **UI Halloween** — tema dapur berhantu yang gelap, hantu melayang,
  aksen labu oranye. Responsif HP.

## Privasi

Dapur, favorit, dan daftar belanjamu tersimpan **hanya di browsermu**
(`localStorage`). Tidak ada yang dikirim ke server. Tanpa akun, tanpa
pelacakan, tanpa iklan.

## Cara dibuat (Kiro)

Proyek ini dibuat mengikuti alur spec-driven Kiro:

- **Specs** — `.kiro/specs/pantry-phantom/` berisi `requirements.md`,
  `design.md`, dan `tasks.md` (rencana + log verifikasi).
- **Steering** — `.kiro/steering/` berisi `product.md`, `tech.md`, `structure.md`.
- **Hooks** — `.kiro/hooks/` berisi dua hook skema v1
  (cek sintaks + validasi resep saat file disimpan).

Lihat **[KIRO_USAGE.md](KIRO_USAGE.md)** untuk write-up jujur dan terperinci
tentang apa yang benar-benar dilakukan dengan Kiro — termasuk apa yang masih
butuh sesi Kiro yang sudah login. Ringkasnya: Kiro CLI 3.4.0 terpasang dan
terverifikasi di Linux; pemilik proyek (Adi) sudah login ke Kiro via Google
dan menebus 4.000 kredit Kiroween pada 30 Nov 2026; artefak spec/steering/hook
ditulis mengikuti format resmi Kiro dan divalidasi dengan dokumen resmi.

## Uji sendiri

```bash
node --check data/recipes.js && node --check app.js   # sintaks
node scripts/validate-recipes.js                     # integritas data resep
node tools/test-matching.js                          # logika pencocokan (6 skenario)
PYTHONPATH=$HOME/.local/lib/python3.12/site-packages python3 dev/test-app.py   # e2e browser + screenshot
```

Uji browser (30 Nov 2026) lolos 14/14 dengan 0 JS error: dapur kosong →
dapur demo (17 bahan, 6 resep 100%) → modal resep 88% → daftar belanja +3 →
filter vegetarian (9 resep) → filter <30 mnt (10 resep) → cari "rendang"
(1 resep) → masak malam ini (Nasi Goreng) → favorit → panggil resep →
tampilan HP 390px. Screenshot: `shots/`. Video demo: `dev/demo/pantry-phantom-demo.mp4` (43,6 dtk).

## Teknologi

HTML + CSS + JavaScript murni. Tanpa framework, tanpa bundler, tanpa backend,
tanpa dependensi runtime, tanpa CDN.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
