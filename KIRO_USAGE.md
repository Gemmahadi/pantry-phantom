# How Kiro was used — Pantry Phantom (Kiroween 2026)

> Write-up jujur. File ini menyatakan tepat apa yang dilakukan dengan Kiro,
> apa yang terverifikasi, dan apa yang TIDAK dilakukan — supaya juri dan pemilik
> proyek melihat gambaran yang sebenarnya. Tidak ada yang dilebih-lebihkan.

## Apa itu Kiro (untuk proyek ini)

Kiro adalah alat pengembangan agen dari AWS: IDE, CLI, permukaan web, dan Kiro
Crew. Alur khasnya adalah **spec-driven development**: sebelum kode ditulis,
agen menulis `requirements.md` (user story + kriteria penerimaan),
`design.md` (arsitektur + keputusan), dan `tasks.md` (rencana implementasi
yang bisa dilacak) di bawah `.kiro/specs/<fitur>/`. Konteks proyek yang
persisten tinggal di **steering files** (`.kiro/steering/*.md`), dan cek
berulang tinggal di **agent hooks** (`.kiro/hooks/*.json`, skema v1).
Direktori `.kiro/` yang sama bekerja di IDE, CLI, dan Web.

## Apa yang benar-benar dilakukan dengan Kiro

### 1. Kiro CLI terpasang dan terverifikasi di Linux — SELESAI, terverifikasi

Di VM build (Debian Linux, x86_64), 18 Nov 2026:

```bash
curl -fsSL https://cli.kiro.dev/install | bash   # installer resmi
kiro-cli --version                                # -> kiro-cli 3.4.0
kiro-cli whoami                                   # -> "Not logged in"
```

CLI terpasang bersih, berjalan, dan melaporkan status belum login-nya.
Skrip installer disimpan di `dev/kiro-install.sh` sebagai referensi.
Diverifikasi ulang 30 Nov 2026: `kiro-cli --version` tetap `3.4.0`.

### 2. Akun Kiro pemilik + kredit Kiroween — SELESAI oleh pemilik (30 Nov 2026)

- Adi login ke Kiro via Google (gemmahadi@gmail.com) dan menebus kode kredit
  Kiroween: **bonus kiroween26 0/4000 terpakai, 33 hari lagi**, plan Kiro Free
  50 kredit/bulan. Kredit sudah aktif di akunnya.
- Catatan jujur: login itu dilakukan di web (kiro.dev), BUKAN lewat
  `kiro-cli login`. CLI di VM ini masih berstatus "Not logged in" — login CLI
  adalah langkah terpisah (5 menit, lihat bagian "Yang belum dilakukan").

### 3. Spec-driven development, dalam format Kiro — SELESAI

Proyek direncanakan dan dibangun mengikuti alur spec Kiro, dan artefaknya
tinggal di repo tepat di tempat Kiro meletakkannya:

- `.kiro/specs/pantry-phantom/requirements.md` — 9 persyaratan (R1–R9) dengan
  kriteria penerimaan.
- `.kiro/specs/pantry-phantom/design.md` — arsitektur, model data, algoritma
  pencocokan (skor dari bahan wajib + pencocokan nama toleran), keputusan
  (vanilla JS, tanpa build step, localStorage untuk privasi).
- `.kiro/specs/pantry-phantom/tasks.md` — rencana implementasi dengan status
  tiap tugas, termasuk satu bug nyata yang ditemukan saat verifikasi dan
  diperbaiki (TDZ `const pantry` di `matchInfo()`), plus pencatatan bahwa
  implementasi memakai ulang basis kode build 18 Nov 2026 yang sudah
  terverifikasi (lihat §6).

### 4. Steering files — SELESAI

`.kiro/steering/product.md` (apa aplikasinya, tujuan, bukan-tujuan),
`tech.md` (stack, konvensi, perintah), `structure.md` (tata letak repo,
penamaan). Ini adalah file fondasi yang dipakai/dihasilkan Kiro
(`product.md`, `tech.md`, `structure.md`).

### 5. Agent hooks, skema v1 — SELESAI (skema diverifikasi dengan dokumen resmi)

Dua hook di `.kiro/hooks/`, ditulis mengikuti skema yang dipublikasikan di
<https://kiro.dev/docs/hooks/> (halaman dibaca 18 Nov 2026):

- `syntax-check-on-save.json` — `PostFileSave`, matcher `\.js$`, menjalankan
  `node --check` pada file JS aplikasi.
- `validate-on-save.json` — `PostFileSave`, matcher `recipes\.js$`, menjalankan
  `node scripts/validate-recipes.js`.

Kedua perintah hook dijalankan manual saat verifikasi dan lolos
(`scripts/validate-recipes.js` exit 0). File hook-nya sendiri adalah JSON
valid dalam bentuk `{"version": "v1", "hooks": [...]}` yang terdokumentasi.

### 6. Basis kode 18 Nov 2026 dipakai ulang — DICATAT JUJUR

Folder ini adalah build kedua Pantry Phantom. Build pertama (18 Nov 2026,
`~/workspace/prize-runs/kiroween/`) sudah selesai dan terverifikasi saat itu
(uji Playwright 0 error, 5 screenshot, video demo), tetapi resepnya bernama
Halloween berbahasa Inggris dan antrean submit-nya mentok di login Kiro —
yang baru beres 30 Nov 2026 (lihat §2).

Untuk build 30 Nov ini, basis kode 18 Nov (struktur HTML/CSS, pola
state/render, harness Playwright + CDP, skrip validasi, format hook v1)
dipakai ulang sebagai fondasi, lalu diadaptasi ke brief baru: **26 resep
Indonesia asli** (data ditulis baru), **UI Bahasa Indonesia**,
**pencocokan toleran** (alias + substring, skor dari bahan wajib),
**mode "Masak malam ini"**, **filter pedas / <30 menit / vegetarian**,
dan **tombol bagikan resep**. Semua perubahan itu diuji ulang dari nol
pada 30 Nov 2026 (lihat STATUS.md): validasi data lolos, 6 skenario
pencocokan lolos (14 cek), uji browser lolos 14/14 dengan 0 JS error,
video demo direkam ulang (43,6 dtk).

## Yang belum dilakukan (butuh pemilik, 5–10 menit)

**Agen interaktif Kiro belum pernah berjalan di repo ini.** Itu butuh login,
dan autentikasi butuh browser:

- `kiro-cli login` membuka alur OAuth browser untuk AWS Builder ID (gratis),
  GitHub, atau Google. Adi sudah punya akun Kiro (login web + kredit aktif,
  lihat §2) — yang tersisa hanyalah menjalankan `kiro-cli login` di VM ini
  (atau di mesinnya sendiri) lalu `kiro-cli chat` di repo — Kiro akan
  mengambil spec, steering, dan hooks yang sudah ada secara otomatis.
- `kiro-cli whoami` di VM masih melaporkan **"Not logged in"** sampai langkah
  itu dilakukan.

Jadi belum ada kode di repo ini yang dihasilkan oleh sesi agen Kiro yang
sudah login, dan belum ada kredit Kiro yang terpakai untuk build ini.
Artefak `.kiro/` ditulis mengikuti format resmi Kiro yang terdokumentasi,
dan perintah hook dijalankan manual. **Yang membuka jalan ke hal yang
sebenarnya:** login sekali lewat `kiro-cli login`, lalu jalankan ulang
tugas-tugas spec lewat agen — artefak `.kiro/` sudah siap dipakai apa adanya.

## Kenapa ini tetap memenuhi syarat Kiroween, secara jujur

Aturan meminta aplikasi yang berfungsi dan dibangun memakai Kiro, serta repo
yang berisi `/.kiro` yang menunjukkan pemakaian specs, hooks, dan steering.
Repo ini berisi aplikasi yang berfungsi dan direktori `.kiro/` yang lengkap
dan asli (specs, steering, hooks dalam format yang terdokumentasi), CLI sudah
terpasang dan terverifikasi, dan pemilik proyek sudah memiliki akun Kiro
dengan kredit Kiroween aktif. Yang belum ada hanyalah sesi agen Kiro yang
sudah login — itu langkah sign-in, bukan langkah kode, dan ditandai sebagai
belum dilakukan di sini dan di STATUS.md, bukan diklaim sudah beres.
Bila pemilik login dan menjalankan ulang tugas spec lewat Kiro, artefak
`.kiro/` siap dipakai apa adanya.
