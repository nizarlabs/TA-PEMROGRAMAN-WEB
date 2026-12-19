# Progress 3 — Autentikasi dan Hak Akses

Pembaruan ini ditujukan untuk proyek yang sama: `TA-PEMROGRAMAN-WEB`. Jangan membuat folder proyek atau repository baru. File yang ada digabungkan/ditimpa pada folder proyek lama.

## Fitur

- Registrasi dan login menggunakan email serta password.
- Password disimpan sebagai hash PBKDF2-HMAC-SHA-256 dengan salt acak, bukan plaintext.
- Session disimpan pada tabel `sessions`; browser menerima cookie `HttpOnly`, `SameSite=Lax`, dan `Secure` pada HTTPS.
- Endpoint `/api/auth/me` untuk memeriksa sesi dan `/api/auth/logout` untuk mengakhirinya.
- Pendaftaran akun pertama otomatis mendapat role `admin`; pendaftaran berikutnya mendapat role `petugas`. Form registrasi tidak menerima pilihan role dari pengguna.
- Admin dapat melihat, menambah, mengedit, dan menghapus data master barang.
- Petugas hanya dapat melihat data barang. Pembatasan diberlakukan di backend, bukan hanya dengan menyembunyikan tombol di frontend.

> Penting untuk tahap produksi: buat akun Admin pertama sebelum aplikasi dipublikasikan. Mekanisme akun pertama ini memudahkan bootstrap saat pengembangan TA. Sebelum sistem dibuka untuk umum, pendaftaran perlu dibatasi melalui undangan/persetujuan Admin atau mekanisme setup Admin satu kali.

## Langkah penerapan pada proyek yang sudah ada

1. Hentikan server dengan `Ctrl + C`.
2. Ekstrak ZIP pembaruan ini ke folder proyek lama `SISTEM-INVENTARIS-BARANG`, dan izinkan Windows menggabungkan folder serta menimpa file yang diminta. Jangan menghapus folder `.git`, `.wrangler`, atau `node_modules`.
3. Pastikan `backend/wrangler.jsonc` menggunakan mode lokal (tidak ada properti `"remote": true`). Untuk pengembangan sehari-hari, binding D1 tetap `local`.
4. Dari terminal di folder utama proyek, jalankan:

   ```powershell
   npm run db:generate
   ```

   Drizzle Kit akan membuat migrasi baru di `backend/drizzle/` untuk tabel `users` dan `sessions`, serta memperbarui metadata migrasi.
5. Periksa migrasi baru. Pastikan berisi pembuatan tabel `users`, `sessions`, indeks email/token, dan relasi `sessions.user_id` ke `users.id`.
6. Terapkan migrasi ke database lokal:

   ```powershell
   npm run db:migrate:local
   ```

7. Jalankan aplikasi:

   ```powershell
   npm run dev
   ```

8. Buka `http://localhost:5173`, pilih **Daftar**, lalu buat akun pertama. Akun pertama otomatis menjadi **Admin**.
9. Logout, lalu daftar menggunakan email berbeda. Akun kedua otomatis menjadi **Petugas**.
10. Uji hak akses:
    - Admin: tombol Tambah, Edit, dan Hapus tampil dan dapat digunakan.
    - Petugas: hanya dapat melihat dan mencari data; tombol pengelolaan master data tidak tampil.
    - Untuk memastikan proteksi backend, saat login sebagai Petugas, permintaan `POST`, `PUT`, dan `DELETE` ke `/api/barang` harus mendapat HTTP `403`.
11. Uji login ulang dan logout. Setelah logout, endpoint `/api/barang` harus mengembalikan HTTP `401` sampai pengguna login kembali.
12. Setelah seluruh tes lokal berhasil, buat commit dan push ke repository GitHub yang sama.

## Endpoint autentikasi

| Method | Endpoint | Kegunaan |
|---|---|---|
| GET | `/api/auth/me` | Memeriksa status login |
| POST | `/api/auth/register` | Membuat akun; role ditetapkan backend |
| POST | `/api/auth/login` | Membuat sesi login |
| POST | `/api/auth/logout` | Menghapus sesi dan cookie |

## Hak akses

| Fitur | Admin | Petugas |
|---|---:|---:|
| Melihat barang dan kategori | Ya | Ya |
| Menambah barang | Ya | Tidak |
| Mengedit barang | Ya | Tidak |
| Menghapus barang | Ya | Tidak |

## Database

Progress 3 menambahkan dua tabel:

- `users`: nama, email unik, password hash, role, status aktif, dan waktu pembuatan.
- `sessions`: user pemilik sesi, hash token, waktu kedaluwarsa, dan waktu pembuatan.

Jalankan migrasi remote hanya setelah migrasi dan tes lokal berhasil:

```powershell
npm run db:migrate:remote
```

Jangan jalankan seed Progress 2 lagi untuk migrasi autentikasi. Tidak ada data barang/kategori yang perlu dihapus.

## GitHub

Setelah semua tes berhasil:

```powershell
git status
git add .
git commit -m "Progress 3: Autentikasi dan hak akses Admin Petugas"
git push origin main
```
