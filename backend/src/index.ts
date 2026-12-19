import { Hono } from 'hono'
import { drizzle } from 'drizzle-orm/d1'
import { asc, eq, sql } from 'drizzle-orm'
import type { D1Database } from '@cloudflare/workers-types'
import { barang, kategori } from './db/schema'
import { authRoutes, requireAdmin, requireAuth, type AppEnv } from './auth'

type KondisiBarang = 'Baik' | 'Perlu Perbaikan' | 'Rusak'
type BarangInput = {
  kode: string
  nama: string
  kategoriId: number
  stok: number
  satuan: string
  lokasi: string
  kondisi: KondisiBarang
}

const app = new Hono<AppEnv>()
const kondisiValid: KondisiBarang[] = ['Baik', 'Perlu Perbaikan', 'Rusak']

function parseBarangInput(value: unknown): { data?: BarangInput; error?: string } {
  if (!value || typeof value !== 'object') return { error: 'Data barang tidak valid.' }

  const body = value as Record<string, unknown>
  const kode = typeof body.kode === 'string' ? body.kode.trim() : ''
  const nama = typeof body.nama === 'string' ? body.nama.trim() : ''
  const kategoriId = Number(body.kategoriId)
  const stok = Number(body.stok)
  const satuan = typeof body.satuan === 'string' ? body.satuan.trim() : ''
  const lokasi = typeof body.lokasi === 'string' ? body.lokasi.trim() : ''
  const kondisi = typeof body.kondisi === 'string' ? body.kondisi : ''

  if (!kode || !nama || !satuan || !lokasi) {
    return { error: 'Kode, nama, satuan, dan lokasi barang wajib diisi.' }
  }
  if (!Number.isInteger(kategoriId) || kategoriId <= 0) return { error: 'Silakan pilih kategori barang.' }
  if (!Number.isInteger(stok) || stok < 0) return { error: 'Stok harus berupa bilangan bulat dan tidak boleh negatif.' }
  if (!kondisiValid.includes(kondisi as KondisiBarang)) return { error: 'Kondisi barang tidak valid.' }

  return { data: { kode, nama, kategoriId, stok, satuan, lokasi, kondisi: kondisi as KondisiBarang } }
}

function createDb(binding: D1Database) {
  return drizzle(binding)
}

// Endpoint pemeriksaan kesehatan tetap publik agar koneksi Worker dapat dipantau.
app.get('/api/testing', async (c) => {
  const db = createDb(c.env.DB)
  await db.run(sql`SELECT 1`)
  return c.json({ success: true, message: 'Backend Hono dan Cloudflare D1 berhasil terhubung!' })
})

// Semua endpoint data inventaris hanya dapat digunakan setelah login.
app.route('/api/auth', authRoutes)
app.use('/api/kategori', requireAuth)
app.use('/api/kategori/*', requireAuth)
app.use('/api/barang', requireAuth)
app.use('/api/barang/*', requireAuth)

app.get('/api/kategori', async (c) => {
  const db = createDb(c.env.DB)
  const data = await db.select().from(kategori).orderBy(asc(kategori.nama)).all()
  return c.json({ success: true, total: data.length, data })
})

app.get('/api/barang', async (c) => {
  const db = createDb(c.env.DB)
  const data = await db
    .select({
      id: barang.id,
      kode: barang.kode,
      nama: barang.nama,
      kategoriId: barang.kategoriId,
      kategori: kategori.nama,
      stok: barang.stok,
      satuan: barang.satuan,
      lokasi: barang.lokasi,
      kondisi: barang.kondisi,
    })
    .from(barang)
    .innerJoin(kategori, eq(barang.kategoriId, kategori.id))
    .orderBy(asc(barang.kode))
    .all()

  return c.json({
    success: true,
    message: 'Data inventaris berhasil diambil dari Cloudflare D1.',
    total: data.length,
    data,
  })
})

app.get('/api/barang/:id', async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id) || id <= 0) return c.json({ success: false, message: 'ID barang tidak valid.' }, 400)

  const db = createDb(c.env.DB)
  const data = await db
    .select({
      id: barang.id,
      kode: barang.kode,
      nama: barang.nama,
      kategoriId: barang.kategoriId,
      kategori: kategori.nama,
      stok: barang.stok,
      satuan: barang.satuan,
      lokasi: barang.lokasi,
      kondisi: barang.kondisi,
    })
    .from(barang)
    .innerJoin(kategori, eq(barang.kategoriId, kategori.id))
    .where(eq(barang.id, id))
    .get()

  if (!data) return c.json({ success: false, message: 'Barang tidak ditemukan.' }, 404)
  return c.json({ success: true, data })
})

// Hanya Admin yang boleh mengubah master data barang.
app.post('/api/barang', requireAdmin, async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = parseBarangInput(body)
  if (!parsed.data) return c.json({ success: false, message: parsed.error }, 400)

  const db = createDb(c.env.DB)
  const kategoriAda = await db.select({ id: kategori.id }).from(kategori)
    .where(eq(kategori.id, parsed.data.kategoriId)).get()
  if (!kategoriAda) return c.json({ success: false, message: 'Kategori barang tidak ditemukan.' }, 400)

  const kodeAda = await db.select({ id: barang.id }).from(barang)
    .where(eq(barang.kode, parsed.data.kode)).get()
  if (kodeAda) return c.json({ success: false, message: 'Kode barang sudah digunakan.' }, 409)

  const [created] = await db.insert(barang).values(parsed.data).returning()
  return c.json({ success: true, message: 'Barang berhasil ditambahkan.', data: created }, 201)
})

app.put('/api/barang/:id', requireAdmin, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id) || id <= 0) return c.json({ success: false, message: 'ID barang tidak valid.' }, 400)

  const body = await c.req.json().catch(() => null)
  const parsed = parseBarangInput(body)
  if (!parsed.data) return c.json({ success: false, message: parsed.error }, 400)

  const db = createDb(c.env.DB)
  const existing = await db.select({ id: barang.id }).from(barang).where(eq(barang.id, id)).get()
  if (!existing) return c.json({ success: false, message: 'Barang tidak ditemukan.' }, 404)

  const categoryExists = await db.select({ id: kategori.id }).from(kategori)
    .where(eq(kategori.id, parsed.data.kategoriId)).get()
  if (!categoryExists) return c.json({ success: false, message: 'Kategori barang tidak ditemukan.' }, 400)

  const duplicateCode = await db.select({ id: barang.id }).from(barang)
    .where(eq(barang.kode, parsed.data.kode)).get()
  if (duplicateCode && duplicateCode.id !== id) {
    return c.json({ success: false, message: 'Kode barang sudah digunakan oleh barang lain.' }, 409)
  }

  const [updated] = await db.update(barang)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(barang.id, id))
    .returning()

  return c.json({ success: true, message: 'Data barang berhasil diperbarui.', data: updated })
})

app.delete('/api/barang/:id', requireAdmin, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id) || id <= 0) return c.json({ success: false, message: 'ID barang tidak valid.' }, 400)

  const db = createDb(c.env.DB)
  const [deleted] = await db.delete(barang).where(eq(barang.id, id)).returning({ id: barang.id })
  if (!deleted) return c.json({ success: false, message: 'Barang tidak ditemukan.' }, 404)

  return c.json({ success: true, message: 'Barang berhasil dihapus.' })
})

app.notFound((c) => c.json({ success: false, message: 'Endpoint tidak ditemukan.' }, 404))

app.onError((error, c) => {
  console.error('API error:', error)
  return c.json(
    { success: false, message: 'Terjadi kesalahan pada server. Periksa konfigurasi database dan log terminal.' },
    500,
  )
})

export default app
