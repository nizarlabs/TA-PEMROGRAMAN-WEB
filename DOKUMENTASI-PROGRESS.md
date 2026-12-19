# Dokumentasi Progress — Sistem Informasi Inventaris Barang

Dokumen ini menjadi catatan utama seluruh tahapan pengembangan proyek **Sistem Informasi Inventaris Barang**. Setiap progress dikerjakan pada project dan repository GitHub yang sama, bukan membuat repository baru.

Repository: [nizarlabs/TA-PEMROGRAMAN-WEB](https://github.com/nizarlabs/TA-PEMROGRAMAN-WEB)

## Daftar tahapan

| Tahap | Fokus pengembangan | Status |
|---|---|---|
| Progress 1 | Fondasi frontend, backend, dan API dummy | Selesai |
| Progress 2 | Cloudflare D1, Drizzle ORM, dan CRUD barang | Selesai |
| Progress 3 | Autentikasi dan hak akses Admin/Petugas | Selesai |
| Progress 4 | Transaksi barang masuk dan keluar | Berikutnya |
| Progress 5 | Dashboard, pencarian, laporan, dan penyempurnaan UI | Direncanakan |
| Tahap akhir | Pengujian, deployment, laporan, dan persiapan demo | Direncanakan |

---

## Progress 1 — Fondasi Frontend dan Backend

### Tujuan

Membuat kerangka awal aplikasi inventaris yang dapat dijalankan secara lokal, menghubungkan frontend dengan backend, dan memastikan API dapat memberikan respons.

### Implementasi

- Membuat frontend menggunakan Vue 3 dan Vite.
- Membuat backend API menggunakan Hono.
- Menyiapkan Cloudflare Workers dan Wrangler untuk runtime backend.
- Menyiapkan styling menggunakan CSS.
- Membuat tampilan awal dashboard inventaris.
- Menyediakan data barang dummy untuk kebutuhan pengujian awal.
- Membuat endpoint pemeriksaan API dan daftar barang.

### Endpoint yang diuji

| Method | Endpoint | Kegunaan |
|---|---|---|
| GET | `/api/testing` | Memeriksa API |
| GET | `/api/barang` | Mengambil daftar barang dummy |

### Menjalankan aplikasi

```powershell
npm install
npm run dev
```

Alamat pengembangan:

- Frontend: http://localhost:5173
- Backend: http://localhost:8787

### Hasil pengujian

Frontend berhasil ditampilkan di browser. Backend dapat dijalankan dan endpoint pengujian serta daftar barang memberikan respons berhasil.

**Status: Selesai.**

Commit: `d3d9478` — Progress 1.

---

## Progress 2 — Integrasi Cloudflare D1, Drizzle ORM, dan CRUD Barang

### Tujuan

Mengganti data dummy dengan penyimpanan database agar data inventaris dapat dikelola dan tetap tersimpan.

### Implementasi

- Membuat database Cloudflare D1 bernama `inventaris-db`.
- Menghubungkan database ke backend melalui binding `DB`.
- Menggunakan Drizzle ORM untuk mendefinisikan schema.
- Membuat tabel `kategori` dan `barang`.
- Membuat file migrasi SQL melalui Drizzle Kit.
- Menyiapkan seed data kategori dan barang.
- Menghubungkan endpoint backend ke database.
- Mengimplementasikan tambah, lihat, ubah, dan hapus barang.
- Menambahkan validasi pada data barang.

### Struktur database

Tabel utama:

- `kategori`: menyimpan daftar kategori barang.
- `barang`: menyimpan identitas, nama, kategori, stok, kondisi, dan informasi barang lainnya.

### Data awal

Seed lokal berisi dua kategori:

- Elektronik
- Furniture

Seed juga berisi lima contoh barang: Laptop Lenovo ThinkPad, Proyektor Epson, Kursi Staf, Printer Canon, dan Meja Kerja.

### Endpoint API

| Method | Endpoint | Kegunaan |
|---|---|---|
| GET | `/api/testing` | Memeriksa koneksi D1 |
| GET | `/api/kategori` | Mengambil daftar kategori |
| GET | `/api/barang` | Mengambil semua barang |
| GET | `/api/barang/:id` | Mengambil detail barang |
| POST | `/api/barang` | Menambahkan barang |
| PUT | `/api/barang/:id` | Memperbarui barang |
| DELETE | `/api/barang/:id` | Menghapus barang |

### Urutan persiapan database lokal

Jalankan dari folder utama proyek:

```powershell
npm install
npx wrangler login
npm run db:generate
npm run db:migrate:local
npm run db:seed:local
npm run dev
```

Keterangan:

1. `npm install` memasang dependensi.
2. `npx wrangler login` menghubungkan Wrangler ke akun Cloudflare untuk operasi yang memerlukan akun.
3. `npm run db:generate` membuat migrasi dari schema Drizzle ketika ada perubahan schema.
4. `npm run db:migrate:local` menerapkan migrasi ke database lokal.
5. `npm run db:seed:local` memasukkan data awal.
6. `npm run dev` menjalankan frontend dan backend untuk pengujian lokal.

Saat database D1 dibuat, konfigurasi `backend/wrangler.jsonc` perlu memiliki `migrations_dir: "drizzle"` pada konfigurasi database.

### Database remote

Migrasi dan seed remote menggunakan perintah berikut:

```powershell
npm run db:migrate:remote
npm run db:seed:remote
```

Perintah tersebut mengubah database Cloudflare remote. Pastikan akun, nama database, dan `database_id` pada konfigurasi sudah benar sebelum menjalankannya. Untuk pengembangan sehari-hari, gunakan mode database lokal.

### Hasil pengujian

CRUD barang berhasil diuji melalui aplikasi. Migrasi dan seed lokal berhasil diterapkan. Database D1 remote juga telah dibuat dan diperiksa melalui Wrangler.

**Status: Selesai.**

Commit: `c0ed5e9` — Progress 2: Integrasi D1 Drizzle ORM dan CRUD Barang.

---

## Progress 3 — Autentikasi dan Hak Akses Admin/Petugas

### Tujuan

Menambahkan sistem akun dan membatasi akses fitur berdasarkan peran pengguna. Pembatasan dilakukan pada frontend dan backend.

### Implementasi keamanan dan autentikasi

- Menambahkan halaman registrasi dan login.
- Menyimpan password dalam bentuk hash PBKDF2-HMAC-SHA-256 dengan salt acak, bukan plaintext.
- Menambahkan tabel `users` dan `sessions`.
- Menyimpan sesi pada database.
- Menggunakan cookie sesi `HttpOnly` dan `SameSite=Lax`; atribut `Secure` digunakan pada HTTPS.
- Menyediakan pemeriksaan status login dan logout.
- Menentukan peran pengguna dari backend.

### Aturan registrasi

- Akun pertama yang didaftarkan pada database memperoleh peran **Admin**.
- Pendaftaran berikutnya memperoleh peran **Petugas**.
- Form registrasi tidak menyediakan pilihan role, sehingga pengguna tidak dapat menaikkan perannya sendiri melalui form.

### Hak akses

| Fitur | Admin | Petugas |
|---|:---:|:---:|
| Melihat barang | Ya | Ya |
| Melihat kategori | Ya | Ya |
| Menambah barang | Ya | Tidak |
| Mengubah barang | Ya | Tidak |
| Menghapus barang | Ya | Tidak |

### Endpoint autentikasi

| Method | Endpoint | Kegunaan |
|---|---|---|
| GET | `/api/auth/me` | Memeriksa status login |
| POST | `/api/auth/register` | Mendaftarkan akun |
| POST | `/api/auth/login` | Membuat sesi login |
| POST | `/api/auth/logout` | Mengakhiri sesi |

### Migrasi database

Progress 3 menambahkan dua tabel:

- `users`: menyimpan nama, email unik, password hash, role, status aktif, dan waktu pembuatan.
- `sessions`: menyimpan pemilik sesi, hash token, waktu kedaluwarsa, dan waktu pembuatan.

Buat dan terapkan migrasi lokal dengan:

```powershell
npm run db:generate
npm run db:migrate:local
npm run dev
```

Migrasi remote hanya diterapkan setelah pengujian lokal berhasil:

```powershell
npm run db:migrate:remote
```

Tidak perlu menjalankan ulang seed Progress 2 hanya untuk menambahkan tabel autentikasi.

### Skenario pengujian

1. Daftarkan akun pertama dan pastikan role yang diberikan adalah Admin.
2. Logout, lalu daftarkan akun lain dengan email berbeda.
3. Pastikan akun kedua memiliki role Petugas.
4. Login sebagai Admin dan uji operasi tambah, ubah, serta hapus barang.
5. Login sebagai Petugas dan pastikan tombol pengelolaan barang tidak tersedia.
6. Uji langsung API sebagai Petugas. Request `POST`, `PUT`, dan `DELETE` pada endpoint barang harus ditolak dengan HTTP `403`.
7. Logout dan pastikan endpoint yang memerlukan autentikasi tidak dapat diakses tanpa sesi.

### Hasil pengujian

- Registrasi, login, pemeriksaan sesi, dan logout berhasil diuji.
- Admin dapat menggunakan fitur pengelolaan barang.
- Petugas dapat melihat data tetapi tidak dapat menambah, mengubah, atau menghapus barang.
- Pengujian backend untuk request Petugas pada operasi POST, PUT, dan DELETE menghasilkan HTTP `403`.

**Status: Selesai.**

Commit: `aad2bd1` — Progress 3: Autentikasi dan Hak Akses Admin Petugas.

> **Catatan untuk penggunaan produksi:** mekanisme akun pertama menjadi Admin cocok untuk tahap pengembangan dan bootstrap. Sebelum aplikasi dipublikasikan untuk umum, registrasi harus dibatasi melalui undangan/persetujuan Admin atau mekanisme setup Admin satu kali.

---

## Alur kerja GitHub

Semua tahap menggunakan repository dan branch `main` yang sama. Tidak perlu membuat repository baru setiap kali memulai progress.

Setelah perubahan dan pengujian selesai:

```powershell
git status
git add .
git commit -m "Progress 4: Transaksi Barang Masuk dan Keluar"
git push origin main
```

Gunakan pesan commit yang sesuai dengan perubahan sebenarnya. Jangan menyalin pesan Progress 4 di atas sebelum fitur Progress 4 benar-benar selesai.

---

## Rencana pengembangan berikutnya

### Progress 4 — Transaksi Barang Masuk dan Keluar

- Mencatat transaksi barang masuk.
- Mencatat transaksi barang keluar.
- Memperbarui stok secara otomatis berdasarkan transaksi.
- Memvalidasi agar stok tidak menjadi negatif.
- Menyediakan riwayat transaksi.

### Progress 5 — Dashboard dan Laporan

- Menyempurnakan ringkasan dashboard.
- Menambahkan pencarian dan filter barang.
- Menyediakan laporan inventaris.
- Menampilkan peringatan stok menipis.
- Menyempurnakan antarmuka dan pengalaman pengguna.

### Tahap akhir — Pengujian dan penyelesaian

- Menguji alur aplikasi dan hak akses.
- Memeriksa validasi serta penanganan error.
- Menyiapkan deployment.
- Menyusun laporan Tugas Akhir.
- Menyiapkan slide dan demonstrasi aplikasi.

---

Dokumen ini akan diperbarui pada repository yang sama setiap kali progress baru selesai.
