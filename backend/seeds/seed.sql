INSERT OR IGNORE INTO kategori (nama) VALUES
  ('Elektronik'),
  ('Furniture');

INSERT OR IGNORE INTO barang (kode, nama, kategori_id, stok, satuan, lokasi, kondisi) VALUES
  ('INV-001', 'Laptop Lenovo ThinkPad', (SELECT id FROM kategori WHERE nama = 'Elektronik'), 12, 'unit', 'Ruang Administrasi', 'Baik'),
  ('INV-002', 'Proyektor Epson', (SELECT id FROM kategori WHERE nama = 'Elektronik'), 4, 'unit', 'Ruang Rapat', 'Baik'),
  ('INV-003', 'Kursi Staf', (SELECT id FROM kategori WHERE nama = 'Furniture'), 25, 'buah', 'Ruang Kerja', 'Baik'),
  ('INV-004', 'Printer Canon', (SELECT id FROM kategori WHERE nama = 'Elektronik'), 3, 'unit', 'Ruang Administrasi', 'Perlu Perbaikan'),
  ('INV-005', 'Meja Kerja', (SELECT id FROM kategori WHERE nama = 'Furniture'), 10, 'buah', 'Ruang Kerja', 'Baik');
