# SIM Toko Elektronik Multi-Cabang — Project Plan

Dokumen ini menggabungkan **Requirement List** dari client, **Tech Stack** yang akan dipakai, dan **Roadmap Pengembangan** dari awal hingga sistem siap dipakai (go-live).

---

## 1. Requirement List (Ringkasan Fitur)

### 1.1 Modul Inventory (Manajemen Stok)
- **Pencatatan Real-time** — barang masuk (dari supplier) & keluar, tersinkronisasi otomatis antar 3 cabang.
- **Low Stock Alert** — notifikasi visual (merah) di dashboard saat stok cabang tertentu mencapai batas minimum.
- **Import Excel Massal** — upload file Excel berisi master data barang & HPP sekaligus, tanpa input manual satu per satu.
- **Multi-Branch Management** — data stok terpisah per cabang (Cabang A, B, C).

### 1.2 Modul POS (Point of Sales / Kasir)
- **UI/UX Sederhana** — tombol besar, clean, mudah dipakai staf yang gaptek.
- **Integrasi Barcode Scanner** — scan barcode via USB scanner langsung masuk ke keranjang.
- **Integrasi Printer Thermal USB (Silent Printing / Kiosk Mode)** — cetak struk otomatis tanpa pop-up print dialog.
- **Auto-Deduct Stock** — stok cabang berkurang real-time begitu transaksi sukses.

### 1.3 Modul Karyawan (Absensi Sederhana)
- **Clock-in / Clock-out** — absensi masuk & keluar shift.
- **Otorisasi PIN/Password** — PIN/password unik per staf saat login/absensi.
- **Log Shift** — pencatatan kasir yang bertanggung jawab per transaksi.

### 1.4 Modul Dashboard Owner (Laporan & Analitik)
- **Akses Eksklusif** — hanya bisa diakses akun Owner.
- **Ringkasan Metrik** — total pendapatan harian & bulanan real-time.
- **Grafik Penjualan** — visualisasi tren penjualan.
- **Top 10 Barang Terlaris** — daftar otomatis produk terlaris per periode.
- **Export Laporan** — download laporan laba/rugi & transaksi (PDF & Excel).

---

## 2. Tech Stack

| Layer | Pilihan | Keterangan |
|---|---|---|
| Backend | **Laravel (PHP)** | MVC rapi, cocok untuk SIM skala enterprise |
| Frontend | **Vue.js / React + Inertia.js** | SPA reaktif, tanpa reload halaman — penting untuk POS |
| Styling | **TailwindCSS** | UI clean dengan tombol besar sesuai requirement |
| Database | **MySQL / PostgreSQL** | RDBMS untuk konsistensi data (ACID), relasional multi-cabang |
| Auth & Role | **Laravel Breeze/Jetstream + Spatie Laravel-Permission** | Role-based access: Owner, Kasir, dsb |
| Import Excel | **maatwebsite/excel** | Import master data barang & HPP massal |
| Export PDF | **barryvdh/laravel-dompdf** | Export laporan laba/rugi |
| Export Excel | **maatwebsite/excel** (export mode) | Export laporan transaksi |
| Barcode Scanner | Native JS keyboard-listener | Scanner USB berperilaku seperti keyboard, cukup listen input + Enter |
| Printer Thermal | **Chrome `--kiosk-printing`** (mudah) atau **QZ Tray** (profesional) | Silent printing tanpa dialog |

### Struktur Tabel Database (inti)
```
branches
users            (role: owner, kasir, dst — via Spatie Permission)
products
branch_product_stocks   (stok per cabang, relasi products <-> branches)
suppliers
stock_movements  (barang masuk/keluar, per cabang)
transactions     (header transaksi kasir)
transaction_items (detail item per transaksi)
shifts           (clock-in/clock-out, kasir yang bertugas)
```

---

## 3. Roadmap Pengembangan (Step-by-Step)

### Fase 0 — Persiapan (Minggu 1)
1. Setup environment: PHP, Composer, Node.js, MySQL/PostgreSQL.
2. Install Laravel baru + pilih starter kit (Breeze/Jetstream dengan Inertia + Vue/React).
3. Setup TailwindCSS (biasanya sudah included di starter kit Inertia).
4. Setup repository Git (branching strategy: `main`, `develop`, `feature/*`).
5. Rancang ERD (Entity Relationship Diagram) final berdasarkan tabel di atas.
6. Setup `.env` untuk koneksi database & konfigurasi dasar.

### Fase 1 — Fondasi Auth & Role (Minggu 1–2)
1. Install & konfigurasi **Spatie Laravel-Permission**.
2. Buat role: `owner`, `kasir` (bisa ditambah `admin-gudang` jika perlu).
3. Buat middleware proteksi route per role (khususnya Dashboard Owner).
4. Implementasi login dengan **PIN/Password** khusus untuk kasir (bisa custom guard atau field tambahan di tabel users).
5. Seeder data awal: 3 cabang (A, B, C) + akun owner + akun kasir dummy.

### Fase 2 — Modul Inventory (Minggu 2–4)
1. Migration & model: `products`, `branch_product_stocks`, `suppliers`, `stock_movements`.
2. CRUD produk (master data barang + HPP).
3. Fitur **Import Excel Massal** dengan `maatwebsite/excel` — buat template Excel, validasi baris, dan handling error import.
4. Fitur pencatatan barang masuk (dari supplier) → update `stock_movements` + `branch_product_stocks`.
5. Fitur **Multi-Branch Management** — filter & pisahkan tampilan stok per cabang di UI.
6. Fitur **Low Stock Alert** — set batas minimum per produk/cabang, tampilkan badge/notifikasi merah di dashboard saat stok ≤ batas.
7. Testing sinkronisasi stok antar cabang (pastikan data tidak tercampur).

### Fase 3 — Modul POS / Kasir (Minggu 4–7)
1. Desain UI kasir: tombol besar, layout keranjang, checkout — pastikan mobile/tablet-friendly jika perlu.
2. Implementasi **listener JavaScript** untuk barcode scanner (capture input cepat + Enter → tambah ke keranjang).
3. Logic keranjang reaktif (Vue/React state) — tambah/kurang qty, hapus item, hitung total real-time.
4. Endpoint transaksi (checkout): simpan `transactions` + `transaction_items`, lalu **Auto-Deduct Stock** ke `branch_product_stocks` (gunakan DB transaction agar atomic, hindari race condition saat stok bersamaan berkurang).
5. Integrasi **Silent Printing**:
   - Opsi A: setup shortcut Chrome `--kiosk-printing` di PC kasir, trigger `window.print()` dengan template struk HTML/CSS khusus print (ukuran kertas thermal 58mm/80mm).
   - Opsi B (jika butuh lebih stabil/profesional): install **QZ Tray** di PC kasir, integrasikan JS untuk kirim command cetak ESC/POS.
6. Simpan referensi kasir yang login ke setiap transaksi (untuk **Log Shift**).
7. Testing end-to-end: scan barang → checkout → stok berkurang → struk tercetak otomatis.

### Fase 4 — Modul Karyawan / Absensi (Minggu 7–8)
1. Migration & model `shifts` (clock-in, clock-out, user_id, branch_id).
2. UI absensi sederhana dengan otorisasi PIN/Password sebelum clock-in/clock-out.
3. Riwayat/log shift per kasir, bisa dilihat owner.
4. Hubungkan `shifts` dengan `transactions` agar tiap transaksi tercatat di bawah shift & kasir yang aktif.

### Fase 5 — Dashboard Owner (Laporan & Analitik) (Minggu 8–10)
1. Buat halaman khusus dengan proteksi role `owner` saja.
2. Query & tampilkan ringkasan metrik: total pendapatan harian & bulanan (real-time, bisa pakai cache/queue jika data besar).
3. Grafik penjualan (pakai library chart di Vue/React, misalnya Chart.js/ApexCharts) — tren harian/mingguan/bulanan.
4. Query **Top 10 Barang Terlaris** per periode (agregasi dari `transaction_items`).
5. Fitur **Export Laporan**:
   - PDF: pakai `barryvdh/laravel-dompdf`, buat template laporan laba/rugi.
   - Excel: pakai `maatwebsite/excel` export untuk data transaksi mentah.
6. Filter laporan berdasarkan cabang & rentang tanggal.

### Fase 6 — QA, Hardening & Optimasi (Minggu 10–11)
1. Testing menyeluruh tiap modul (unit test untuk logic kritikal: stok, transaksi, laporan).
2. Uji stres skenario multi-cabang: transaksi bersamaan di 2-3 cabang, pastikan stok tetap konsisten.
3. Uji hardware nyata: scanner USB & printer thermal di PC kasir sungguhan (bukan cuma simulasi browser).
4. Audit keamanan dasar: validasi input, proteksi CSRF (default Laravel), rate limiting login, sanitasi upload Excel.
5. Optimasi query (index database pada kolom yang sering di-filter: branch_id, product_id, tanggal transaksi).

### Fase 7 — Deployment & Go-Live (Minggu 11–12)
1. Setup server produksi (VPS/cloud) — konfigurasi PHP, Nginx/Apache, MySQL/PostgreSQL.
2. Build asset frontend (`npm run build`), konfigurasi `.env` produksi.
3. Setup domain, SSL (HTTPS).
4. Migrasi database + seeding data awal cabang & produk (bisa pakai fitur Import Excel yang sudah dibangun).
5. Setup PC kasir per cabang: install Chrome dengan shortcut `--kiosk-printing` (atau QZ Tray), pasang scanner & printer.
6. Training singkat untuk staf kasir & owner.
7. Monitoring pasca-launch (cek error log, performa, feedback user) selama 1-2 minggu pertama.

---

## 4. Catatan Tambahan
- Estimasi total di atas ±12 minggu, bisa disesuaikan tergantung ukuran tim developer.
- Modul **POS** adalah bagian paling kritikal (butuh testing hardware langsung), sebaiknya jangan ditunda ke akhir project.
- Pertimbangkan membuat **backup otomatis database harian** mengingat ini sistem transaksi keuangan.
- Untuk skalabilitas ke depan (misal tambah cabang baru), struktur `branch_product_stocks` yang relasional sudah mendukung ini tanpa perlu restrukturisasi besar.
