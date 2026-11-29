# Product Steering — Pantry Phantom

## Produk
Pantry Phantom: "Ada bahan apa di dapur? Ini yang bisa kamu masak."
Aplikasi web gratis, tanpa akun, tanpa backend. Pengguna Indonesia, berbahasa
Indonesia, membuka dari HP.

## Prinsip produk
1. **Kejujuran skor.** Persentase kecocokan dihitung dari bahan WAJIB saja.
   Jangan pernah menampilkan 100% untuk resep yang bahannya masih banyak kurang.
2. **Fungsi dulu, dekorasi kemudian.** Tema Halloween harus membuat aplikasi
   berkesan, bukan menghalangi: kontras tetap terbaca, tombol tetap besar,
   tidak ada animasi yang memperlambat.
3. **Tanpa karangan.** Setiap resep adalah masakan Indonesia nyata dengan bahan
   dan langkah yang benar. Kalau ragu, buang bahan/langkah itu — jangan mengarang.
4. **Tanpa akun, tanpa jejak.** Tidak ada login, tidak ada pelacakan. Favorit
   dan daftar belanja hanya di perangkat pengguna (localStorage).
5. **Satu halaman, semua jalan.** Tidak ada tautan mati, tidak ada placeholder,
   tidak ada "segera hadir".

## Audiens
- Pengguna: siapa saja yang buka kulkas/dapur dan bingung mau masak apa.
- Juri Kiroween: menilai dampak, implementasi Kiro, desain, inovasi, presentasi.
  Karena itu: UI harus polished, spec Kiro harus nyata, dan write-up pemakaian
  Kiro harus jujur.

## Yang TIDAK dilakukan
- Tidak memakai AI/ML (pencocokan berbasis aturan — transparan dan teruji).
- Tidak mengambil resep dari internet saat runtime (data statis, terkurasi).
- Tidak meminta data pribadi apa pun.
