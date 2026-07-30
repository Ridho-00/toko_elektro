# UI/UX Specification — SIM Toko Elektronik Multi-Cabang

Prinsip utama desain: **Simpel, Bersih, Terang, Font Besar & Tegas**. Target user termasuk staf berumur yang belum terbiasa dengan aplikasi kompleks — jadi setiap layar harus punya *satu fokus tindakan yang jelas*, minim menu tersembunyi, dan tidak ada elemen dekoratif yang tidak perlu.

---

## 1. Design System (Berlaku di Semua Halaman)

### 1.1 Warna Dasar
| Token | Hex (contoh) | Penggunaan |
|---|---|---|
| `bg-base` | `#FFFFFF` | Latar belakang utama |
| `bg-subtle` | `#F5F6F8` | Latar section/card, abu-abu muda |
| `border` | `#E2E5EA` | Garis pembatas tabel/card |
| `text-primary` | `#1A1D23` | Teks utama, kontras tinggi di atas putih |
| `text-secondary` | `#6B7280` | Teks pendukung/label |
| `accent-primary` | `#2563EB` (biru) atau `#16A34A` (hijau) | Tombol utama, highlight, link aktif |
| `accent-primary-hover` | sedikit lebih gelap dari accent | State hover/active |
| `danger` | `#DC2626` | Alert stok rendah, error |
| `success` | `#16A34A` | Konfirmasi transaksi sukses |
| `warning` | `#F59E0B` | Peringatan non-kritis |

> Catatan: Pilih **satu** warna aksen (biru **atau** hijau) sebagai warna utama brand, lalu warna kedua dipakai terbatas (misalnya hijau khusus untuk tombol "sukses/proses"). Jangan pakai dua warna aksen besar bersamaan di layar yang sama — bikin bingung.

**Tidak ada dark mode.** Seluruh halaman (termasuk Dashboard Owner) tetap latar terang, karena lingkungan toko cenderung terang dan dark mode justru menurunkan kontras di bawah cahaya ruangan.

### 1.2 Tipografi
- Font: sans-serif modern & jelas (misal **Inter**, **Poppins**, atau **Nunito Sans**) — hindari font tipis/kondensasi.
- Skala ukuran (mobile/desktop kasir & dashboard):

| Elemen | Ukuran | Weight |
|---|---|---|
| Angka Total Bayar (POS) | 56–72px | Bold (700) |
| Judul Halaman (H1) | 28–32px | Bold (700) |
| Judul Section (H2) | 20–24px | Semibold (600) |
| Body / label tombol | 16–18px | Medium–Semibold (500–600) |
| Teks sekunder / caption | 14px | Regular (400) |

- Kontras teks minimal setara **WCAG AA** (teks gelap di atas latar terang, hindari abu-abu terlalu muda untuk teks penting).

### 1.3 Komponen Umum
- **Tombol**: sudut membulat (rounded-lg), padding besar (minimal 48px tinggi untuk tombol yang sering ditekan di POS), state hover/active jelas.
- **Card**: latar `bg-subtle` atau putih dengan border tipis + sedikit shadow, sudut membulat.
- **Ikon**: gunakan ikon outline sederhana (misal set **Lucide**), selalu didampingi label teks — jangan hanya ikon tanpa keterangan (penting untuk staf yang gaptek).
- **Tidak ada menu dropdown bertingkat/tersembunyi** untuk fungsi yang sering dipakai. Semua aksi utama tampil langsung di layar (tombol besar), bukan disembunyikan di balik ikon "..." atau hamburger menu.

---

## 2. Halaman Kasir (POS)

**Prinsip: satu layar penuh, tanpa scroll, fokus 100% ke transaksi. Tidak ada elemen admin/navigasi lain yang terlihat.**

### 2.1 Layout Umum
Layar dibagi 2 kolom (asumsi layar desktop/tablet landscape ± 1366×768 ke atas):

```
┌─────────────────────────────────────────┬───────────────────────┐
│  KOLOM KIRI/TENGAH (± 65% lebar)         │  KOLOM KANAN (± 35%)  │
│                                           │                       │
│  [ 🔍  Cari / Scan Barcode............ ] │   TOTAL BAYAR         │
│                                           │   Rp 1.250.000        │
│  ─────────────────────────────────────   │   (angka sangat besar)│
│  Daftar Belanja (scrollable dalam area   │                       │
│  ini saja, bukan seluruh halaman):       │  ─────────────────   │
│                                           │                       │
│  1. Kabel HDMI 2M      x2   Rp 100.000   │  [Rp50.000] [Rp100rb] │
│  2. Charger USB-C      x1   Rp  75.000   │  [Rp150.000][Uang Pas]│
│  3. Powerbank 10.000mAh x1  Rp1.075.000  │                       │
│     ...                                  │  ┌───────────────────┐│
│                                           │  │  PROSES / CETAK   ││
│                                           │  │      STRUK        ││
│                                           │  └───────────────────┘│
└─────────────────────────────────────────┴───────────────────────┘
```

### 2.2 Detail Bagian Kiri/Tengah
- **Kolom pencarian besar** di paling atas, selalu dalam kondisi *focus/aktif* secara default (auto-focus saat halaman POS dibuka atau setelah transaksi selesai) sehingga kasir/scanner bisa langsung "tembak" barcode tanpa klik dulu.
- Placeholder text: `Scan barcode atau ketik nama barang...`
- Ukuran input tinggi (≥56px), font besar, border tebal saat fokus (visual feedback jelas kalau scanner berhasil membaca).
- **Daftar belanja** tampil seperti struk panjang di bawah kolom pencarian: nama barang, qty (dengan tombol +/- kecil untuk koreksi), harga satuan, subtotal per baris.
- Area daftar belanja ini **scroll internal saja** (contained scroll) — bukan scroll seluruh halaman — sehingga kolom pencarian & tombol total di kanan tetap selalu terlihat (sticky).
- Tiap baris punya tombol "hapus" (ikon tempat sampah) kecil di ujung kanan baris, untuk koreksi cepat kalau salah scan.

### 2.3 Detail Bagian Kanan
- **Label "TOTAL BAYAR"** dengan angka nominal dalam font sangat besar (56–72px, bold), warna teks gelap kontras tinggi — ini elemen paling mencolok di seluruh layar.
- **Tombol nominal uang pas** — grid tombol (misal 2 kolom): Rp50.000 / Rp100.000 / Rp150.000 / "Uang Pas". Tombol ini otomatis mengisi jumlah uang diterima agar kasir tidak perlu ketik manual untuk pecahan umum.
- Di bawahnya, field kecil "Uang Diterima" (auto-terisi jika pakai tombol nominal, atau bisa diketik manual jika uang customer tidak pas) dan "Kembalian" (dihitung otomatis).
- **Tombol utama "PROSES / CETAK STRUK"**: paling besar, warna aksen penuh (biru/hijau), diletakkan di posisi paling mudah dijangkau (bawah kolom kanan), full-width kolom kanan, tinggi ±64px+.
- Setelah tombol ditekan → transaksi tersimpan, stok auto-deduct, struk otomatis tercetak (silent print), lalu form otomatis reset & kolom pencarian auto-focus kembali untuk transaksi berikutnya.

### 2.4 Yang Sengaja Tidak Ada di Layar Ini
- Tidak ada sidebar/menu navigasi ke modul lain (Inventory, Laporan, dsb).
- Tidak ada tombol "Tambah Barang Baru", "Edit Produk", atau menu admin apa pun.
- Satu-satunya elemen non-transaksi yang boleh ada: info kecil di pojok (nama kasir yang login + tombol "Clock Out / Ganti Shift") — ditaruh di pojok atas, kecil, tidak mengganggu fokus utama.

---

## 3. Halaman Dashboard Owner

**Prinsip: modern, informatif, tapi tetap terang dan rapi — bukan gaya "dark admin panel" pada umumnya.**

### 3.1 Layout Umum
```
┌───────────┬─────────────────────────────────────────────────────┐
│           │  Halo, Owner 👋                     [Filter Cabang▾]│
│  SIDEBAR  ├─────────────────────────────────────────────────────┤
│           │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐    │
│  🏠 Dashboard│ Pendapatan │ Total     │ Barang Hampir      │    │
│  📦 Inventory│ Hari Ini   │ Transaksi │ Habis              │    │
│  🧾 Transaksi│ Rp 4,2jt   │ 87        │ 5 item ⚠️           │    │
│  👤 Karyawan │└──────────┘ └──────────┘ └──────────────────┘    │
│  📊 Laporan ├─────────────────────────────────────────────────────┤
│  ⚙️ Pengaturan│  Grafik Penjualan (30 Hari Terakhir)              │
│           │  [ Line chart naik-turun penjualan harian ]         │
│           ├─────────────────────────────────────────────────────┤
│           │  Top 10 Barang Terlaris          [Export PDF/Excel] │
│           │  [ Tabel kecil: Nama | Terjual | Pendapatan ]       │
└───────────┴─────────────────────────────────────────────────────┘
```

### 3.2 Sidebar (Kiri)
- Lebar tetap (± 240–260px), latar `bg-subtle` sedikit berbeda dari konten utama agar terpisah jelas.
- Menu: Dashboard, Inventory, Transaksi, Karyawan, Laporan, Pengaturan.
- Item menu aktif diberi highlight warna aksen (background lembut + teks warna aksen atau garis vertikal di kiri item).
- Ikon + label teks (bukan ikon saja).
- Logo/nama toko di paling atas sidebar.

### 3.3 Cards Ringkasan Metrik (Atas)
- 3 card sejajar (grid 3 kolom di desktop, stack vertikal di layar sempit):
  1. **Pendapatan Hari Ini** — angka besar + persentase perubahan dibanding kemarin (opsional, panah naik/turun kecil).
  2. **Total Transaksi** — jumlah transaksi hari ini/bulan ini (bisa toggle).
  3. **Barang Hampir Habis** — jumlah item + warna aksen `danger` (merah) jika ada, agar langsung menarik perhatian; klik card ini bisa langsung menuju halaman Inventory yang sudah ter-filter stok rendah.
- Card menggunakan latar putih/`bg-subtle`, border tipis, angka besar & bold, label kecil di atas angka.

### 3.4 Grafik Penjualan
- Line chart tren penjualan (harian, dengan opsi filter periode: 7 hari / 30 hari / bulan ini).
- Warna garis = warna aksen utama, dengan area gradient tipis di bawah garis untuk kesan modern.
- Sumbu & grid minimalis, tidak terlalu ramai garis bantu.

### 3.5 Top 10 Barang Terlaris
- Tabel ringkas: Peringkat, Nama Barang, Jumlah Terjual, Total Pendapatan.
- Baris pertama (top 1) bisa diberi sedikit highlight (misal medali emas kecil/badge) untuk kesan "leaderboard" ringan.
- Tombol **Export** (PDF & Excel) diletakkan konsisten di pojok kanan atas section laporan.

---

## 4. Halaman Data (Inventory)

**Prinsip: mirip spreadsheet Excel agar familiar bagi staf, tapi dengan penanda visual otomatis untuk stok kritis.**

### 4.1 Layout
```
┌─────────────────────────────────────────────────────────────────┐
│  [ 🔍 Cari barang... ]     [Filter: Stok Terendah ▾] [+ Import] │
├─────┬───────────────┬────────┬──────────┬──────────┬────────────┤
│ Kode│ Nama Barang   │ Cabang │ Stok     │ Harga    │ Status     │
├─────┼───────────────┼────────┼──────────┼──────────┼────────────┤
│ 001 │ Kabel HDMI 2M │ A      │ 45       │ Rp50.000 │ Aman       │
│ 002 │ Charger USB-C │ B      │  3  ⚠️   │ Rp75.000 │ 🔴 Rendah  │  <- baris merah
│ 003 │ Powerbank 10K │ A      │ 12       │Rp150.000 │ Aman       │
│ ... │               │        │          │          │            │
└─────┴───────────────┴────────┴──────────┴──────────┴────────────┘
```

### 4.2 Detail Komponen
- **Kolom pencarian cepat** di pojok kiri atas tabel — filter live saat mengetik (tanpa reload).
- **Tombol Filter** di sebelah kanan pencarian, dengan opsi seperti "Urutkan: Stok Terendah", "Urutkan: Nama A-Z", "Filter per Cabang".
- **Tombol Import Excel** tetap ada di halaman ini (bukan di POS) — sesuai requirement modul Inventory.
- Tabel bergaya spreadsheet: garis pembatas antar sel/baris jelas (`border` token), header kolom sticky (tetap terlihat saat scroll ke bawah pada data panjang), font monospaced-friendly untuk kolom angka (stok, harga) agar mudah dibandingkan sekilas.
- **Highlight otomatis baris stok rendah**: seluruh baris (bukan cuma satu sel) diberi latar belakang merah muda pudar (`#FEE2E2`) + teks status merah tegas ("Rendah"/ikon ⚠️), begitu stok ≤ batas minimum yang ditentukan. Ini membuat baris kritis langsung "melompat" secara visual tanpa perlu membaca detail.
- Baris normal tetap putih/`bg-subtle` selang-seling (zebra striping tipis) agar mata tidak lelah membaca banyak baris — gaya umum spreadsheet.
- Aksi per baris (edit, lihat riwayat stok) lewat ikon kecil di kolom paling kanan, bukan klik ke seluruh baris (menghindari klik tidak sengaja).

---

## 5. Ringkasan Prinsip Desain (Checklist)

- ✅ Latar terang (putih/abu muda), tanpa dark mode.
- ✅ Satu warna aksen utama (biru atau hijau), dipakai konsisten di semua tombol utama.
- ✅ Font besar & tegas, terutama untuk angka penting (Total Bayar) dan tombol aksi.
- ✅ Layar POS tanpa scroll utama, kolom pencarian + daftar belanja di kiri, total & tombol proses di kanan.
- ✅ Layar POS steril dari menu admin — murni untuk transaksi.
- ✅ Dashboard Owner: sidebar kiri + cards metrik di atas + grafik & tabel di bawah, tetap bertema terang.
- ✅ Halaman Inventory bergaya tabel Excel, dengan baris stok rendah otomatis berubah merah.
- ✅ Tidak ada menu tersembunyi/bertingkat untuk fungsi yang sering dipakai — semua aksi utama langsung terlihat.
