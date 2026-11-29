# Kiroween 2026 — Paket submission: Pantry Phantom

> Untuk robo/koordinator: semua yang dibutuhkan untuk mengisi form Devpost.
> Belum ada yang di-submit — langkah GitHub/YouTube/Devpost adalah tugas
> robo/Adi (lihat STATUS.md).

## Hackathon

- **Event:** Kiroween 2026 — https://kiroween.devpost.com/
- **Kategori:** Costume Contest (aplikasi apa saja + UI Halloween yang polished dan unforgettable)
- **Deadline:** Jumat, 4 Des 2026, 14:00 PT (= Sabtu 5 Des 2026, 05:00 WIB)
- **Hadiah:** $100.000+ (1st $30.000, 2nd $20.000, 3rd $10.000). Pendaftaran gratis.
- **Eligibilitas:** Indonesia TIDAK ada di daftar negara yang dikecualikan.
  Proyek baru (dibangun 30 Okt – 4 Des 2026). Tim solo (Adi / GEMMA WORKS).
  Ide Pantry Phantom dari 18 Nov 2026, belum pernah dibangun sebelum 30 Okt —
  tetap eligible sebagai proyek baru.

## Proyek

- **Nama:** Pantry Phantom
- **Tagline:** "Find recipes from what's in your kitchen." / "Mau masak apa malam ini dari bahan yang sudah ada di dapur?"
- **Apa itu:** Aplikasi web gratis tanpa daftar yang mencocokkan 26 resep
  asli Indonesia dengan bahan di dapur pengguna. Persen kecocokan, bahan
  yang kurang, daftar belanja, favorit, filter, mode "Masak malam ini",
  dan "Panggil resep". Sepenuhnya statis, bekerja offline, tidak ada yang
  keluar dari browser.
- **URL live:** https://gemmaworks.web.id/pantry-phantom/ (live, 30 Nov 00:23 WIB, HTTP 200)
- **Repo GitHub publik:** https://github.com/Gemmahadi/pantry-phantom (publik, MIT, commit 7748dee)
- **Video demo:** https://youtu.be/3s_1dHkek6k (43,6 dtk, publik, channel Gemma Hadi, upload 30 Nov 00:28 WIB — tanpa 2SV)
- **Lisensi:** MIT (file LICENSE di root repo; tampilkan di bagian About repo).

## Isian Devpost (draf)

### Elevator pitch (deskripsi singkat)

Pantry Phantom mengakhiri kebingungan jam 6 sore "masak apa malam ini?":
beri tahu ia isi dapurmu dan ia menunjukkan resep mana dari 26 resep
Indonesia asli yang bisa kamu masak sekarang, seberapa dekat kamu dengan
resep lainnya, dan apa yang perlu dibeli. Tanpa akun, tanpa pelacakan,
tanpa bahan terbuang — hanya hantu ramah di dapur berhantu.

### What it does (deskripsi panjang)

Buka Pantry Phantom dan isi dapur virtualmu — ketik bahan atau ketuk chip
cepat per kategori. Setiap resep langsung menampilkan persen kecocokan:
resep 100% menyala hijau ("kamu punya semuanya!"), sisanya mencantumkan
tepat bahan apa yang masih kurang. Buka resep mana pun untuk takaran dan
langkah demi langkah, kirim bahan yang kurang ke daftar belanja dalam satu
ketuk, simpan favorit, filter berdasarkan pedas, waktu, atau vegetarian,
atau tekan "Masak malam ini" dan biarkan Phantom memutuskan makan malam.
Ke-26 resep semuanya asli dan bisa dimasak — Nasi Goreng, Soto Ayam, Rawon,
Sayur Lodeh, Rendang, Gado-Gado — dengan UI Halloween gelap yang polished,
hantu melayang, dan aksen labu oranye. Dapurmu tidak pernah meninggalkan
perangkatmu: tersimpan di localStorage, tanpa akun dan tanpa server.

### How we built it (write-up Kiro — pakai KIRO_USAGE.md sebagai sumber)

Dibangun spec-first dengan Kiro: requirements, design doc, dan daftar tugas
yang bisa dilacak di `.kiro/specs/pantry-phantom/`; steering files
(product/tech/structure) di `.kiro/steering/`; dan dua agent hook skema v1 di
`.kiro/hooks/` (cek sintaks + validasi resep saat disimpan). Kiro CLI 3.4.0
terpasang dan terverifikasi di Linux; pemilik proyek login ke Kiro via Google
dan menebus 4.000 kredit Kiroween pada 30 Nov 2026. Lihat KIRO_USAGE.md
untuk catatan jujur yang lengkap, termasuk satu langkah yang masih tersisa:
login `kiro-cli` untuk mengaktifkan sesi agen interaktif di repo.

### Challenges we ran into

- Build pertama (18 Nov) mentok di login Kiro: CLI butuh OAuth browser
  (AWS Builder ID) yang tidak bisa dilakukan lingkungan build headless —
  artefak spec/steering/hook ditulis mengikuti format resmi Kiro yang
  terdokumentasi dan divalidasi manual. Login + redeem kredit akhirnya
  dilakukan pemilik sendiri pada 30 Nov 2026.
- Chromium di VM ini crash dengan flag launch default Playwright (SIGTRAP)
  — diatasi dengan meluncurkan Chrome manual + koneksi CDP.
- Bug nyata yang tertangkap verifikasi 30 Nov: TDZ `const pantry` di
  `matchInfo()` (variabel lokal menutupi variabel global) — diperbaiki
  sebelum rilis; uji browser sesudahnya 14/14 lolos, 0 JS error.
- Screenshot HP sempat kosong pada pengambilan pertama (resize viewport
  + smooth-scroll yang masih berjalan) — diatasi dengan mematikan
  smooth-scroll dan jeda lebih panjang; render HP terverifikasi baik.

### What's next

- Opsional: login `kiro-cli` dan jalankan ulang tugas spec lewat agen live.
- Lebih banyak resep (set musiman), bagikan dapur lewat tautan, toggle metrik/imperial.

## Checklist submission

- [x] Aplikasi berfungsi, terverifikasi di browser asli (Playwright, 0 page error)
- [x] Isi repo GitHub publik siap (folder ini; lisensi MIT)
- [x] Direktori `/.kiro` di root repo berisi specs, steering, hooks (TIDAK di .gitignore)
- [x] Video demo < 3 menit direkam (`dev/demo/pantry-phantom-demo.mp4`, 43,6 dtk)
- [x] Screenshot (`shots/`)
- [x] Write-up jujur pemakaian Kiro (`KIRO_USAGE.md`)
- [x] Akun Kiro pemilik + 4.000 kredit Kiroween aktif (0/4000 terpakai, 30 Nov 2026)
- [x] Push repo ke GitHub publik — selesai 30 Nov 00:22 WIB (https://github.com/Gemmahadi/pantry-phantom, commit 7748dee)
- [x] Deploy URL live — selesai 30 Nov 00:23 WIB (https://gemmaworks.web.id/pantry-phantom/, HTTP 200)
- [x] Upload video demo ke YouTube (publik) — selesai 30 Nov 00:28 WIB: https://youtu.be/3s_1dHkek6k
- [ ] Submit di Devpost sebelum 4 Des 2026 14:00 PT — tugas robo/Adi
