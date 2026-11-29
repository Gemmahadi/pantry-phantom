# Structure Steering — Pantry Phantom

## Tata letak repo
```
pantry-phantom/
├── index.html                  # satu-satunya halaman
├── style.css                   # seluruh gaya
├── app.js                      # seluruh logika aplikasi
├── data/
│   └── recipes.js              # const RECIPES (26 resep) — SATU-SATUNYA sumber data resep
├── .kiro/
│   ├── specs/pantry-phantom/
│   │   ├── requirements.md     # apa yang dibangun
│   │   ├── design.md           # bagaimana dibangun
│   │   └── tasks.md            # daftar tugas + status
│   ├── steering/
│   │   ├── product.md          # aturan produk
│   │   ├── tech.md             # aturan teknologi
│   │   └── structure.md        # file ini
│   └── hooks/
│       └── recipes-validation.json   # validasi data resep saat file berubah
├── LICENSE                     # MIT (wajib Devpost)
├── README.md                   # cara jalan + cara submit
├── KIRO-USAGE.md               # write-up pemakaian Kiro (jujur)
├── STATUS.md                   # progres + hasil tes + sisa tugas
└── shots/                      # screenshot verifikasi (bukan bagian deploy)
```

## Aturan struktur
1. **`.kiro/` WAJIB ada di root dan ikut ke repo GitHub** (jangan masuk
   `.gitignore`). Tanpa direktori ini, entri bisa didiskualifikasi.
2. **Tidak ada file hasil build.** Repo hanya berisi file sumber.
3. **Screenshot verifikasi di `shots/`** — bukan bagian aplikasi; boleh
   di-exclude saat deploy bila perlu, tapi tidak wajib.
4. **Satu bahasa per file.** Komentar kode dan dokumen dalam Bahasa Indonesia
   (istilah teknis boleh Inggris). Antarmuka aplikasi Bahasa Indonesia.
5. **Nama file huruf kecil, pemisah `-`.** Tidak ada spasi di nama file.
