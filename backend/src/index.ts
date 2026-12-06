import { Hono } from 'hono'

const app = new Hono()

const daftarBarang = [
  {
    id: 1,
    kode: 'INV-001',
    nama: 'Laptop Lenovo ThinkPad',
    kategori: 'Elektronik',
    stok: 12,
    satuan: 'unit',
    lokasi: 'Ruang Administrasi',
    kondisi: 'Baik',
  },
  {
    id: 2,
    kode: 'INV-002',
    nama: 'Proyektor Epson',
    kategori: 'Elektronik',
    stok: 4,
    satuan: 'unit',
    lokasi: 'Ruang Rapat',
    kondisi: 'Baik',
  },
  {
    id: 3,
    kode: 'INV-003',
    nama: 'Kursi Staf',
    kategori: 'Furniture',
    stok: 25,
    satuan: 'buah',
    lokasi: 'Ruang Kerja',
    kondisi: 'Baik',
  },
  {
    id: 4,
    kode: 'INV-004',
    nama: 'Printer Canon',
    kategori: 'Elektronik',
    stok: 3,
    satuan: 'unit',
    lokasi: 'Ruang Administrasi',
    kondisi: 'Perlu Perbaikan',
  },
  {
    id: 5,
    kode: 'INV-005',
    nama: 'Meja Kerja',
    kategori: 'Furniture',
    stok: 10,
    satuan: 'buah',
    lokasi: 'Ruang Kerja',
    kondisi: 'Baik',
  },
]

app.get('/api/testing', (c) => {
  return c.json({
    success: true,
    message: 'Backend Hono berhasil terhubung!',
  })
})

app.get('/api/barang', (c) => {
  return c.json({
    success: true,
    message: 'Data inventaris berhasil diambil.',
    total: daftarBarang.length,
    data: daftarBarang,
  })
})

app.notFound((c) => c.json({ success: false, message: 'Endpoint tidak ditemukan.' }, 404))

export default app
