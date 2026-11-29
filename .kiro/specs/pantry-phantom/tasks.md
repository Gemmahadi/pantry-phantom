# Tasks — Pantry Phantom

> Status: v2 (30 Nov 01:20 WIB) — Fase 1–3 SELESAI dan terverifikasi.
> Centang `[x]` saat selesai; penyimpangan dicatat di bawah.

## Fase 1 — Fondasi
- [x] 1. Buat struktur proyek + `.kiro/specs`, `.kiro/steering`, `.kiro/hooks`
- [x] 2. Tulis `LICENSE` (MIT) + `README.md` + `KIRO_USAGE.md` (draf jujur)
      — catatan: file write-up bernama `KIRO_USAGE.md` (sesuai tautan footer
      dan penamaan build 18 Nov), bukan `KIRO-USAGE.md` seperti disebut di
      brief awal. Isinya sama dengan yang diminta brief.
- [x] 3. Tulis data resep `data/recipes.js` (26 resep Indonesia, format sesuai design.md)
      — ditulis subagent penulis data (30 Nov 00:08–00:09), `node --check`
      lolos, 26 resep, semua cek integritas lolos.

## Fase 2 — Aplikasi
- [x] 4. `index.html` — struktur: header, input dapur, chip kategori, toolbar filter, grid hasil, modal detail, panel daftar belanja, footer
- [x] 5. `style.css` — tema Halloween gelap elegan, responsif (360px / 768px / 1024px)
- [x] 6. `app.js` — state + normalisasi/alias + mesin pencocokan + render hasil
- [x] 7. `app.js` — filter (waktu/pedas/vegetarian/favorit) + mode "Masak malam ini"
- [x] 8. `app.js` — favorit + daftar belanja (localStorage) + bagikan resep (share/clipboard)

## Fase 3 — Verifikasi
- [x] 9. Validasi data: `node --check data/recipes.js`; `scripts/validate-recipes.js` lolos semua cek (26 resep, 61 nama bahan unik)
- [x] 10. Uji logika pencocokan (`tools/test-matching.js`): 6 skenario, 14 cek, semua lolos
      — Nasi Goreng 100% di urutan atas; hanya "telur" -> tidak ada yang 100%;
      dapur demo -> 6 resep 100%; dapur kosong -> semua 0%; alias "nasi" jalan;
      Sayur Bayam 100% dengan bahan lengkap.
- [x] 11. Uji di browser (`dev/test-app.py`, Playwright + CDP): 14/14 cek lolos, 0 JS error
      — screenshot desktop + HP di `shots/` (7 file + 08-mobile-recipes)
- [x] 12. Uji alur: tambah bahan -> hasil terurut -> buka detail -> tambah ke daftar belanja
      -> favorit -> bagikan (tombol ada; penyalinan clipboard tidak diuji otomatis
      karena butuh izin clipboard headless — alur share memakai Web Share API
      bila ada, fallback clipboard; kode diperiksa manual)
- [x] 13. Tulis `STATUS.md` (progres, hasil tes, screenshot, sisa tugas robo/Adi)

## Fase 4 — Serah terima (tugas robo/Adi, BUKAN koordinator ini)
- [x] 14. Push repo GitHub publik (pastikan `/.kiro` ikut, jangan di-gitignore)
      — diverifikasi 29 Nov 2026: https://github.com/Gemmahadi/pantry-phantom
      publik, branch `main`, 9 file `.kiro/` ter-track, `.gitignore` tidak memuat `.kiro/`.
- [x] 15. Deploy live ke https://gemmaworks.web.id/pantry-phantom/
      — live 30 Nov 00:23 WIB, HTTP 200 (tercatat di SUBMISSION.md)
- [x] 16. Video demo < 3 menit (YouTube publik) — https://youtu.be/3s_1dHkek6k
      (`dev/demo/pantry-phantom-demo.mp4`, 43,6 dtk; upload 30 Nov 00:28 WIB,
      tercatat di SUBMISSION.md)
- [ ] 17. Submit Devpost sebelum 5 Des 2026 05:00 WIB

## Penyimpangan dari rencana
- **Basis kode dipakai ulang (keputusan 30 Nov 00:20, dicatat di sini).**
  Folder lama `~/workspace/prize-runs/kiroween/` (18 Nov) ternyata berisi
  build Pantry Phantom yang SUDAH lengkap dan terverifikasi (uji Playwright
  0 error, screenshot, video demo). Struktur HTML/CSS, pola state/render,
  harness Playwright + CDP, skrip validasi, dan format hook v1 dipakai ulang
  sebagai fondasi; lalu diadaptasi ke brief 30 Nov: 26 resep Indonesia baru,
  UI Bahasa Indonesia, pencocokan toleran + skor bahan wajib, mode "Masak
  malam ini", filter pedas/<30 mnt/vegetarian, tombol bagikan. Semua perubahan
  diuji ulang dari nol (Fase 3 di atas).
- **Dapur ikut tersimpan di localStorage** (design.md awal bilang sesi saja).
  Dipertahankan dari basis 18 Nov karena UX-nya lebih baik (dapur tetap ada
  sesudah reload); requirements R1 tidak melarangnya.
- **"Panggil resep" (acak) dipertahankan** sebagai tambahan di samping mode
  "Masak malam ini" yang diminta brief — sudah berfungsi dan teruji.
- **Font display Creepster (Google Fonts CDN) DIHAPUS.** Brief/teknologi
  melarang CDN wajib; judul kini memakai system stack tebal. Tampilan tetap
  Halloween lewat warna + bayangan.
- **Bug ditemukan saat verifikasi (30 Nov ~01:15):** TDZ `const pantry` di
  `matchInfo()` — deklarasi lokal menutupi variabel global sehingga halaman
  gagal render (0 kartu). Diperbaiki (variabel lokal diganti `p`); uji
  browser sesudahnya 14/14 lolos.
- **Screenshot HP sempat kosong** pada pengambilan pertama di `dev/test-app.py`
  (resize viewport + smooth-scroll masih berjalan). Diatasi: matikan
  smooth-scroll + jeda lebih panjang; render HP terverifikasi baik
  (hero + grid, 390px).
