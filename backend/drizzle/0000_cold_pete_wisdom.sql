CREATE TABLE `barang` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`kategori_id` integer NOT NULL,
	`stok` integer DEFAULT 0 NOT NULL,
	`satuan` text DEFAULT 'unit' NOT NULL,
	`lokasi` text NOT NULL,
	`kondisi` text DEFAULT 'Baik' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`kategori_id`) REFERENCES `kategori`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `barang_kode_unique` ON `barang` (`kode`);--> statement-breakpoint
CREATE TABLE `kategori` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nama` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kategori_nama_unique` ON `kategori` (`nama`);