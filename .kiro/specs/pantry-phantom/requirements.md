# Requirements — Pantry Phantom

> Spec Kiroween 2026 (Costume Contest). Proyek baru, dibangun 30 Nov – 4 Des 2026.
> Status: DRAFT v1 (30 Nov 00:10 WIB) — ditulis sebelum implementasi; diupdate bila implementasi menyimpang.

## 1. Ringkasan
Pantry Phantom adalah aplikasi web statis pencari resep masakan Indonesia berdasarkan
bahan yang sudah ada di dapur pengguna. Pengguna memasukkan bahan yang dimiliki,
aplikasi mencocokkan resep yang bisa dibuat, diurutkan dari kecocokan tertinggi,
dan menunjukkan bahan yang masih kurang beserta daftar belanjanya.

## 2. Pengguna sasaran
- Orang Indonesia yang bingung mau masak apa dari bahan yang ada di rumah.
- Juri Kiroween (membuka dari HP, menilai UI + fungsi + kedalaman pemakaian Kiro).

## 3. Persyaratan fungsional

### R1. Input bahan
- R1.1 Pengguna bisa mengetik bahan bebas (teks + tombol/Enter).
- R1.2 Chip cepat bahan dapur Indonesia, dikelompokkan per kategori: sayur, protein,
  bumbu, karbo. Klik chip = tambah/hapus bahan.
- R1.3 Bahan yang dipilih tampil sebagai chip yang bisa dihapus satu per satu dan
  dibersihkan sekaligus ("Hapus semua").
- R1.4 Duplikat bahan tidak mungkin (normalisasi nama sebelum disimpan).

### R2. Pencocokan resep (inti)
- R2.1 Setiap resep punya daftar bahan; tiap bahan bertanda `essential` (wajib) atau
  pelengkap.
- R2.2 Skor kecocokan = bahan essential yang dimiliki / total bahan essential × 100%,
  dibulatkan. Resep tanpa bahan essential memakai semua bahan sebagai penyebut.
- R2.3 Pencocokan nama bahan toleran: normalisasi huruf kecil + spasi; cocok bila
  sama persis ATAU salah satu mengandung yang lain (substring, min. 3 karakter),
  plus peta alias kecil (mis. "nasi" → "nasi putih").
- R2.4 Urutan hasil: skor tertinggi dulu; seri → bahan kurang paling sedikit;
  seri lagi → waktu masak tersingkat.
- R2.5 Resep skor 100% mendapat label "Bisa dibuat sekarang".

### R3. Tampilan resep
- R3.1 Kartu hasil menampilkan: nama, skor %, waktu, porsi, kesulitan, tag pedas/
  vegetarian, bahan dimiliki vs kurang (kurang yang essential ditandai jelas).
- R3.2 Detail resep (modal): bahan lengkap dengan takaran, langkah bernomor,
  waktu, porsi, kesulitan.
- R3.3 Tanpa bahan yang dipilih, aplikasi menampilkan semua resep + ajakan
  memasukkan bahan (bukan halaman kosong).

### R4. Filter
- R4.1 Filter waktu: hanya resep < 30 menit.
- R4.2 Filter pedas: semua / hanya pedas / tanpa pedas.
- R4.3 Filter vegetarian saja.
- R4.4 Filter "Favorit saja".
- R4.5 Filter kombinasi (AND) dan bisa direset sekaligus.

### R5. Mode "Masak malam ini"
- R5.1 Satu tombol memilih resep skor tertinggi (seri → waktu tersingkat) dan
  membuka detailnya.

### R6. Daftar belanja
- R6.1 Dari detail resep, bahan yang kurang bisa ditambahkan ke daftar belanja.
- R6.2 Daftar belanja tampil di panel sendiri; tiap item bisa dicentang (sudah dibeli)
  dan dihapus; ada tombol salin daftar dan kosongkan daftar.
- R6.3 Daftar belanja tersimpan di localStorage.

### R7. Favorit
- R7.1 Tiap resep bisa ditandai favorit (hati); tersimpan di localStorage.
- R7.2 Favorit tampil di filter "Favorit saja" dan dihitung di header.

### R8. Bagikan resep
- R8.1 Tombol bagikan memakai Web Share API bila tersedia; bila tidak, menyalin
  teks resep (nama + bahan + langkah ringkas) ke clipboard dengan konfirmasi.

### R9. Data resep
- R9.1 Minimal 24 resep Indonesia asli yang umum, dengan bahan + langkah yang
  BENAR (bukan karangan).
- R9.2 Setiap resep: id, nama, deskripsi singkat, waktu (menit), porsi,
  kesulitan (Mudah/Sedang/Sulit), pedas (bool), vegetarian (bool), tag,
  bahan (nama, takaran, essential, kategori), langkah bernomor (≥4).
- R9.3 Nama bahan konsisten antar resep (satu ejaan per bahan).

## 4. Persyaratan non-fungsional
- N1. Web statis murni (HTML/CSS/JS, tanpa build step, tanpa backend) — bisa
  di-host di hosting statis mana pun.
- N2. Responsif HP (lebar 360px harus nyaman dipakai; juri umumnya membuka dari HP).
- N3. Bahasa antarmuka: Indonesia; nama aplikasi + tagline Inggris di header.
- N4. Tema Halloween elegan: gelap, aksen labu/oranye, hantu halus — polished dan
  memorable, fungsi tetap nomor satu. Tanpa placeholder/lorem ipsum.
- N5. Semua tombol berfungsi; tidak ada tautan mati.
- N6. localStorage dipakai hanya untuk favorit + daftar belanja (bukan untuk
  menyimpan resep).
- N7. Aksesibilitas dasar: tombol berlabel jelas, kontras teks memadai,
  bisa dipakai dengan keyboard untuk input utama.

## 5. Di luar cakupan (v1)
- Akun/login, sinkronisasi cloud, pencarian resep dari internet, upload foto bahan,
  penghitung nutrisi, multi-bahasa.
