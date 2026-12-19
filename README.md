# Sistem Informasi Inventaris Barang

Aplikasi berbasis web untuk membantu pengelolaan data inventaris barang. Proyek ini dikembangkan secara bertahap sebagai Tugas Akhir mata kuliah Pemrograman Web.

> **Status pengembangan:** Progress 1, 2, dan 3 telah diselesaikan. Riwayat, fitur, dan panduan setiap tahap tersedia di [DOKUMENTASI-PROGRESS.md](./DOKUMENTASI-PROGRESS.md).

## Gambaran Proyek

Sistem ini dikembangkan dengan pola frontend dan backend terpisah dalam satu repository. Pengembangan dilakukan bertahap pada project yang sama agar kode, database, dokumentasi, dan riwayat perubahan tetap terpusat.

### Teknologi yang digunakan

| Bagian | Teknologi | Kegunaan |
|---|---|---|
| Frontend | Vue 3 + Vite | Antarmuka aplikasi |
| Styling | CSS murni | Tampilan dan tata letak |
| Backend | Hono | REST API |
| Runtime | Cloudflare Workers + Wrangler | Menjalankan backend |
| Database | Cloudflare D1 | Penyimpanan data berbasis SQLite |
| ORM | Drizzle ORM + Drizzle Kit | Schema dan migrasi database |

## Fitur yang sudah tersedia

- Dashboard inventaris barang.
- Menampilkan daftar barang dan kategori.
- Menambah, melihat detail, mengubah, dan menghapus data barang.
- Penyimpanan data melalui Cloudflare D1.
- Registrasi, login, pemeriksaan sesi, dan logout.
- Hak akses berdasarkan peran **Admin** dan **Petugas**.
- Pembatasan operasi tambah, ubah, dan hapus barang pada backend untuk akun Petugas.

## Menjalankan proyek di komputer lokal

### 1. Persyaratan

- Node.js 20.19+ atau 22.12+.
- npm.
- Visual Studio Code (disarankan).

Akun Cloudflare diperlukan ketika akan mengelola database remote atau melakukan deployment.

### 2. Instal dependensi

Jalankan terminal dari folder utama repository:

```powershell
npm install
```

### 3. Siapkan database lokal

Jalankan migrasi yang sudah tersedia di repository:

```powershell
npm run db:migrate:local
```

Masukkan data awal kategori dan barang:

```powershell
npm run db:seed:local
```

Jika schema database diubah pada tahap pengembangan berikutnya, buat file migrasi baru dengan:

```powershell
npm run db:generate
```

### 4. Jalankan aplikasi

```powershell
npm run dev
```

Buka alamat berikut di browser:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8787

Untuk menghentikan server, tekan `Ctrl + C` pada terminal.

## Akun dan hak akses

Pendaftaran pertama pada database akan memperoleh peran **Admin**. Pendaftaran berikutnya memperoleh peran **Petugas**. Penetapan peran dilakukan oleh backend, bukan dipilih melalui form registrasi.

| Hak akses | Admin | Petugas |
|---|:---:|:---:|
| Melihat data barang | Ya | Ya |
| Melihat kategori | Ya | Ya |
| Menambah barang | Ya | Tidak |
| Mengubah barang | Ya | Tidak |
| Menghapus barang | Ya | Tidak |

**Catatan keamanan:** mekanisme Admin pada pendaftaran pertama ditujukan untuk bootstrap pengembangan. Sebelum aplikasi dibuka untuk penggunaan umum, proses registrasi perlu dibatasi melalui undangan/persetujuan Admin atau mekanisme setup Admin satu kali.

## Dokumentasi pengembangan

Buka **[DOKUMENTASI-PROGRESS.md](./DOKUMENTASI-PROGRESS.md)** untuk melihat:

- Rincian Progress 1, Progress 2, dan Progress 3.
- Fitur dan perubahan pada setiap tahap.
- Endpoint API.
- Panduan migrasi dan pengujian database.
- Pengujian autentikasi dan hak akses.
- Riwayat commit dan arah pengembangan berikutnya.

## Struktur repository

```text
TA-PEMROGRAMAN-WEB/
├── backend/
│   ├── drizzle/              # File migrasi database
│   ├── seeds/                # Data awal database
│   ├── src/
│   │   ├── db/               # Schema Drizzle
│   │   ├── auth.ts            # Logika autentikasi
│   │   └── index.ts           # API Hono
│   └── wrangler.jsonc         # Konfigurasi Cloudflare
├── frontend/
│   └── src/
│       ├── services/          # Komunikasi dengan API
│       ├── App.vue
│       ├── main.js
│       └── style.css
├── drizzle.config.ts
├── package.json
├── package-lock.json
├── README.md
└── DOKUMENTASI-PROGRESS.md
```

## Pengembangan berikutnya

Tahap selanjutnya adalah pengembangan transaksi barang masuk dan barang keluar, termasuk validasi jumlah dan pembaruan stok otomatis. Rincian tahap berikutnya akan dicatat dalam dokumen progres yang sama.

---

Dikembangkan sebagai proyek Tugas Akhir mata kuliah **Pemrograman Web**.
