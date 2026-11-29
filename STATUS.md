# STATUS — Pantry Phantom (Kiroween 2026)

> Update terakhir: 30 Nov 2026 ~01:25 WIB. Build aplikasi SELESAI dan
> terverifikasi. Sisa: push repo, deploy live, upload video, submit Devpost
> (tugas robo/Adi — lihat "Sisa tugas" di bawah).

## Ringkasan
Web app statis pencari resep Indonesia dari isi dapur. 26 resep asli,
pencocokan toleran dengan skor dari bahan wajib, filter, mode "Masak malam
ini", daftar belanja, favorit, bagikan resep. UI Halloween gelap elegan,
Bahasa Indonesia, responsif HP. Kategori: Costume Contest. Deadline submit
Devpost: **5 Des 2026 05:00 WIB**.

## File
```
pantry-phantom/
├── index.html                  # satu halaman (Bahasa Indonesia)
├── style.css                   # tema Halloween, responsif, tanpa CDN
├── app.js                      # logika (pencocokan, filter, favorit, belanja, share)
├── data/recipes.js             # 26 resep Indonesia (const RECIPES)
├── .kiro/
│   ├── specs/pantry-phantom/   # requirements.md, design.md, tasks.md
│   ├── steering/               # product.md, tech.md, structure.md
│   ├── hooks/                  # syntax-check-on-save.json, validate-on-save.json (v1)
│   └── settings/mcp.json       # {} (kosong)
├── scripts/validate-recipes.js # cek integritas data resep
├── tools/test-matching.js      # uji logika pencocokan (Node, 6 skenario)
├── dev/test-app.py             # uji e2e browser (Playwright + CDP)
├── dev/record-demo.py          # perekam video demo
├── dev/demo/pantry-phantom-demo.mp4   # video demo 43,6 dtk, 3,2 MB
├── dev/demo/frame-hero.jpg, frame-grid.jpg  # cuplikan isi video
├── shots/                      # 8 screenshot verifikasi
├── LICENSE (MIT), README.md, KIRO_USAGE.md, SUBMISSION.md, STATUS.md (file ini)
└── .gitignore                  # TIDAK mengabaikan .kiro/ (wajib ikut repo)
```

## Asal-usul build (penting, jujur)
Folder lama `~/workspace/prize-runs/kiroween/` (18 Nov 2026) ternyata berisi
build Pantry Phantom yang SUDAH lengkap dan terverifikasi — tetapi resepnya
bernama Halloween berbahasa Inggris dan antreannya mentok di login Kiro.
Build 30 Nov ini memakai ulang fondasi itu (struktur HTML/CSS, pola
state/render, harness Playwright + CDP, skrip validasi, format hook v1),
lalu mengadaptasi ke brief baru: 26 resep Indonesia, UI Bahasa Indonesia,
pencocokan toleran + skor bahan wajib, "Masak malam ini", filter
pedas/<30 mnt/vegetarian, tombol bagikan. Semua perubahan diuji ulang dari
nol (lihat "Hasil tes"). Detail adaptasi + penyimpangan: `tasks.md` dan
`design.md` §8.

## Hasil tes (30 Nov 2026)
- `node --check data/recipes.js && node --check app.js` — SYNTAX_OK.
- `node scripts/validate-recipes.js` — semua cek lolos (26 resep, 61 nama
  bahan unik, tiap resep ≥5 bahan dan ≥4 langkah, kategori + kesulitan valid).
- `node tools/test-matching.js` — 6 skenario, 14 cek, SEMUA LOLOS:
  - S1 bahan Nasi Goreng lengkap → Nasi Goreng 100% urutan pertama,
    hanya kurang cabai merah (opsional).
  - S2 hanya "telur" → tidak ada resep 100%; resep berbahan telur di 5 besar.
  - S3 dapur demo (17 bahan) → 6 resep 100% (Nasi Goreng, Mie Goreng,
    Tempe Orek, Oseng Tempe, Telur Balado, Sayur Bayam).
  - S4 dapur kosong → semua 0%, terurut menurut bahan kurang.
  - S5 alias "nasi" → "nasi putih" tetap 100%.
  - S6 Sayur Bayam 100% dengan bahan lengkap (jagung opsional).
- `dev/test-app.py` (Playwright + CDP, Chrome headless) — **14/14 cek
  lolos, 0 JS error**:
  - Dapur kosong: 26 kartu, "26 resep ditemukan".
  - Dapur demo: 17 bahan, "6 resep bisa dimasak penuh", kartu pertama
    Nasi Goreng 100% cocok.
  - Modal Sup Ayam 88% (7 dari 8 bahan wajib); tombol Bagikan ada;
    daftar belanja +3.
  - Filter vegetarian: 9 resep. Filter <30 mnt: 10 resep.
  - Cari "rendang": 1 resep. Masak malam ini → Nasi Goreng.
  - Favorit: 1 resep. Panggil resep: membuka modal. Hero HP 390px tampil.
- Screenshot `shots/`: 01-hero-empty, 02-demo-pantry, 03-recipe-modal,
  04-cook-tonight, 05-favorites, 06-full-page, 07-mobile (390px),
  08-mobile-recipes — semuanya diperiksa visual dan tampil benar.
- Video demo `dev/demo/pantry-phantom-demo.mp4`: 43,6 dtk (< 3 menit),
  3,2 MB, H.264 + faststart; 2 frame cuplikan diperiksa (hero + grid).
- Bug yang ditemukan & diperbaiki saat verifikasi: TDZ `const pantry` di
  `matchInfo()` (halaman gagal render, 0 kartu) — diperbaiki, uji ulang
  14/14 lolos. Screenshot HP sempat kosong sekali (resize + smooth-scroll)
  — diatasi di skrip uji, render HP terverifikasi baik.

## Yang belum diuji otomatis
- Penyalinan clipboard tombol "Bagikan resep" / "Salin daftar" (butuh izin
  clipboard yang tidak tersedia di Chrome headless; kode diperiksa manual —
  memakai Web Share API bila ada, fallback clipboard + konfirmasi).
- Kinerja di HP fisik Adi (tampilan 390px terverifikasi di emulator saja).

## Fakta Kiro (jujur — lihat KIRO_USAGE.md)
- Kiro CLI 3.4.0 terpasang di `~/.local/bin/kiro-cli`, terverifikasi
  (`--version` 30 Nov 2026).
- Adi login ke Kiro via Google (gemmahadi@gmail.com) + redeem kredit
  Kiroween BERHASIL 30 Nov 00:09 WIB: bonus kiroween26 0/4000 terpakai,
  33 hari lagi, plan Kiro Free 50 kredit/bulan. Kredit aktif di akunnya.
- `kiro-cli` di VM masih "Not logged in" (login web ≠ login CLI).
  Agen interaktif Kiro belum pernah berjalan di repo ini — butuh
  `kiro-cli login` oleh Adi (5 menit, opsional sebelum submit).
- Tidak ada kredit Kiro yang terpakai untuk build ini.

## Sisa tugas (robo / Adi)
1. **Push repo GitHub publik** (nama yang disarankan: `pantry-phantom`).
   Pastikan `/.kiro` ikut ter-push (tidak ada di `.gitignore`).
   Tautan footer `https://github.com/gemmaworks/pantry-phantom` masih 404
   sampai repo dibuat.
2. **Deploy live** ke https://gemmaworks.web.id/pantry-phantom/ (file statis
   dari folder ini; `shots/` dan `dev/` tidak perlu ikut deploy, tapi tidak
   berbahaya bila ikut).
3. **Upload video demo** `dev/demo/pantry-phantom-demo.mp4` ke YouTube
   (publik, < 3 menit — 43,6 dtk) — lalu isi URL-nya di SUBMISSION.md.
4. **Submit Devpost** sebelum 5 Des 2026 05:00 WIB (teks isian di
   SUBMISSION.md; butuh URL repo + URL live + URL YouTube).
5. Opsional: `kiro-cli login` + jalankan ulang tugas spec lewat agen live
   (memperkuat klaim "built using Kiro"); draf blog + sosial untuk bonus
   prize ada di folder lama `~/workspace/prize-runs/kiroween/`
   (BLOG_DRAFT.md, SOCIAL_DRAFT.md — berbahasa Inggris, resep lama;
   perlu penyesuaian bila dipakai).
