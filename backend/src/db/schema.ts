import { sql } from 'drizzle-orm'
import {
  integer,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core'

export const kategori = sqliteTable('kategori', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nama: text('nama').notNull().unique(),
})

export const barang = sqliteTable('barang', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  kode: text('kode').notNull().unique(),
  nama: text('nama').notNull(),
  kategoriId: integer('kategori_id')
    .notNull()
    .references(() => kategori.id, { onDelete: 'restrict' }),
  stok: integer('stok').notNull().default(0),
  satuan: text('satuan').notNull().default('unit'),
  lokasi: text('lokasi').notNull(),
  kondisi: text('kondisi', {
    enum: ['Baik', 'Perlu Perbaikan', 'Rusak'],
  })
    .notNull()
    .default('Baik'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
})
