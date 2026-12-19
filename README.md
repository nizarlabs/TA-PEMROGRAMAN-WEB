# TA Pemrograman Web — Sistem Informasi Inventaris Barang

Aplikasi web untuk mengelola inventaris barang. Proyek dikembangkan bertahap sebagai Tugas Akhir mata kuliah Pemrograman Web.

## Teknologi

- Vue 3 + Vite — frontend
- CSS murni — styling antarmuka
- Hono — backend API
- Cloudflare Workers + Wrangler — runtime backend
- Cloudflare D1 — database SQLite terkelola
- Drizzle ORM + Drizzle Kit — schema dan pembuatan migrasi database

## Progress 2

- Integrasi Cloudflare D1 dengan backend Hono.
- Schema database `kategori` dan `barang` menggunakan Drizzle ORM.
- API membaca kategori dan barang.
- API tambah, lihat detail, edit, dan hapus barang.
- Form CRUD pada dashboard.
- Validasi kode barang, kategori, stok, dan kondisi.

## Persyaratan

- Node.js 20.19+ atau 22.12+
- npm
- Akun Cloudflare
- Visual Studio Code (disarankan)

## 1. Instal dependensi

Jalankan dari folder utama proyek:

```powershell
npm install
```

## 2. Login Cloudflare

```powershell
npx wrangler login
```

Browser akan terbuka untuk meminta izin akun Cloudflare.

## 3. Buat database D1

```powershell
npm run db:create
```

Wrangler akan membuat database bernama `inventaris-db` dan menambahkan binding `DB` ke `backend/wrangler.jsonc`.

Setelah perintah selesai, buka `backend/wrangler.jsonc`. Di dalam objek database pada bagian `d1_databases`, pastikan terdapat properti berikut:

```jsonc
"migrations_dir": "drizzle"
```

Contoh bentuk konfigurasi (gunakan `database_id` yang benar-benar diberikan oleh Wrangler, jangan menyalin ID contoh):

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "inventaris-db",
    "database_id": "ISI_DENGAN_ID_DARI_WRANGLER",
    "migrations_dir": "drizzle"
  }
]
```

## 4. Buat migrasi dari schema Drizzle

```powershell
npm run db:generate
```

Perintah ini membaca `backend/src/db/schema.ts` dan menghasilkan file SQL migrasi di `backend/drizzle/`.

## 5. Terapkan migrasi ke database lokal

```powershell
npm run db:migrate:local
```

Saat diminta konfirmasi, ketik `y` lalu Enter.

## 6. Isi data awal (seed)

```powershell
npm run db:seed:local
```

Perintah ini memasukkan dua kategori dan lima contoh barang ke database lokal. `INSERT OR IGNORE` membuat seed aman dijalankan ulang tanpa menggandakan kode barang yang sama.

## 7. Jalankan aplikasi

```powershell
npm run dev
```

Buka `http://localhost:5173`.

## Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/testing` | Memeriksa koneksi D1 |
| GET | `/api/kategori` | Mengambil daftar kategori |
| GET | `/api/barang` | Mengambil semua barang |
| GET | `/api/barang/:id` | Mengambil detail barang |
| POST | `/api/barang` | Menambahkan barang |
| PUT | `/api/barang/:id` | Memperbarui barang |
| DELETE | `/api/barang/:id` | Menghapus barang |

## Menerapkan migrasi ke database Cloudflare (remote)

Setelah pengujian lokal berhasil, jalankan:

```powershell
npm run db:migrate:remote
npm run db:seed:remote
```

Perintah remote mengubah database Cloudflare sungguhan. Jalankan hanya setelah memastikan akun dan database tujuan benar.

## Struktur folder

```text
TA-PEMROGRAMAN-WEB/
├── backend/
│   ├── drizzle/             # Migrasi SQL yang dihasilkan Drizzle Kit
│   ├── seeds/seed.sql       # Data awal kategori dan barang
│   ├── src/
│   │   ├── db/schema.ts     # Schema Drizzle
│   │   └── index.ts         # API Hono
│   └── wrangler.jsonc       # Konfigurasi Cloudflare Workers + D1
├── frontend/
│   └── src/
│       ├── services/api.js
│       ├── App.vue
│       ├── main.js
│       └── style.css
├── drizzle.config.ts
├── package.json
└── README.md
```

## Catatan

Progress 2 menggunakan database lokal D1 terlebih dahulu agar fitur dapat diuji sebelum perubahan diterapkan ke database remote. Jangan mengunggah folder `node_modules` atau data lokal `.wrangler` ke GitHub.
