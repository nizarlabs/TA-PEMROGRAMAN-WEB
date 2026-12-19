# Panduan Singkat Progress 2

Urutan kerja pada Windows PowerShell:

1. `npm install`
2. `npx wrangler login`
3. `npm run db:create`
4. Buka `backend/wrangler.jsonc`, tambahkan `"migrations_dir": "drizzle"` pada objek database D1 yang dibuat Wrangler.
5. `npm run db:generate`
6. `npm run db:migrate:local` lalu jawab `y` jika diminta.
7. `npm run db:seed:local`
8. `npm run dev`
9. Buka `http://localhost:5173` dan uji Tambah, Edit, dan Hapus barang.

Untuk memeriksa file migrasi, lihat folder `backend/drizzle/` setelah langkah 5.
