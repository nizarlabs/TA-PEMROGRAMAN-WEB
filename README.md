# Sistem Informasi Inventaris Barang

Aplikasi web untuk mengelola data inventaris barang. Proyek ini dikembangkan bertahap sebagai proyek Tugas Akhir.

## Teknologi

- Vue 3 + Vite: frontend
- CSS murni: styling antarmuka
- Hono: backend API
- Cloudflare Workers + Wrangler: menjalankan backend
- Fetch API: komunikasi frontend dengan backend

## Persyaratan

- Node.js versi 20.19+ atau 22.12+
- npm
- Visual Studio Code (disarankan)

## Menjalankan proyek

1. Ekstrak folder proyek.
2. Buka folder `SISTEM-INVENTARIS-BARANG` di VS Code.
3. Buka terminal pada folder utama proyek.
4. Jalankan instalasi:

   ```bash
   npm install
   ```

5. Jalankan frontend dan backend bersamaan:

   ```bash
   npm run dev
   ```

6. Buka frontend di `http://localhost:5173`.

## Endpoint API

- `GET http://localhost:8787/api/testing` — memeriksa koneksi backend.
- `GET http://localhost:8787/api/barang` — mengambil daftar barang dummy.

Saat frontend dijalankan melalui Vite, permintaan ke `/api` otomatis diteruskan ke backend melalui proxy.

## Struktur folder

```text
SISTEM-INVENTARIS-BARANG/
├── frontend/
│   ├── src/
│   │   ├── services/api.js
│   │   ├── App.vue
│   │   ├── main.js
│   │   └── style.css
│   ├── index.html
│   └── vite.config.js
├── backend/
│   ├── src/index.ts
│   └── wrangler.jsonc
├── .gitignore
├── package.json
└── README.md
```

## Catatan Progress

Progress 1 menggunakan data dummy untuk memastikan frontend dan backend terhubung. Database Cloudflare D1 dan Drizzle ORM baru ditambahkan pada Progress 2.
