# Dokumen Spesifikasi Lengkap Sistem & Bahan Laporan Akhir
## Aplikasi E-Ticketing Pertunjukan Teater LTC Indonesia

**Dokumen Acuan untuk:** Penyusunan Laporan Akhir & Diagram UML  
**Mata Kuliah:** Manajemen Proyek Informatika (MPI) *(lanjutan pengembangan dari Proyek Kerja Praktek / KP)*  
**Dosen Pengampu:** Mohamad Rudi Wijaya, S.Kom., M.Kom.  
**Nama Proyek:** LTC Indonesia Official E-Ticketing Platform (`ltc-ticketing` v0.1.0)  
**Basis Kode:** Next.js 16.2.6 (App Router + Turbopack), React 19.2.4, TypeScript 5, Drizzle ORM, Turso LibSQL

---

## 1. Informasi Proyek & Struktur Tim (Konteks MPI)

Proyek ini awalnya dibangun sebagai sistem pemesanan tiket pertunjukan teater untuk **LTC Indonesia (Lab Teater Ciputat)** pada mata kuliah Kerja Praktek (KP), lalu dikembangkan lebih lanjut dalam lingkup **Manajemen Proyek Informatika (MPI)** menjadi sistem terintegrasi dengan autentikasi multi-peran, kontrol akses berbasis peran (RBAC), pelacakan tiket real-time di dashboard penonton, verifikasi pembayaran manual berbantuan email otomatis, pemindaian QR anti-duplikasi di pintu masuk gedung, serta antarmuka manajemen admin modern.

### Tim Pengembang & Pembagian Tanggung Jawab (RACI)

| Nama Anggota | Peran Utama | Ruang Lingkup Pekerjaan |
| :--- | :--- | :--- |
| **Aufa Wafi** | Lead Architecture & Backend Flow | Skema database Drizzle ORM & Turso LibSQL, sistem autentikasi (`bcryptjs` + JWT Web Crypto), RBAC `src/proxy.ts`, Server Actions, API Routes, alur Checkout-to-Dashboard, kuota atomik, SMTP Mailer, dan keamanan aplikasi. |
| **Ivandhika Satria** | UI/UX, Motion & 3D Engineering | Design System White Neomorphism (`globals.css`), Lenis Smooth Scroll, Framer Motion, Parallax, komponen 3D HTML/CSS, Landing Page (`/`), dan katalog pertunjukan (`/tiket`). |
| **Wahyu Hidayat** | Pages, Dashboard & QA Verification | Halaman Login/Register (`AuthDoubleSlider`), User Dashboard (`/dashboard`), halaman informasi publik (`/tentang-kami`, `/cara-pesan-tiket`, `/kebijakan-privasi`, `/syarat-ketentuan`), QA end-to-end, dan verifikasi build. |

---

## 2. Panduan Kerangka Laporan Akhir (Bab I sampai Bab V)

Bagian ini memetakan fakta nyata dari sistem agar selaras dengan struktur lima bab laporan akhir Manajemen Proyek Informatika.

### Bab I: Pendahuluan
- **Latar Belakang Masalah:**
  1. Pengelolaan tiket pertunjukan teater LTC Indonesia sebelumnya masih mengandalkan pencatatan manual atau alur *guest-only checkout* tanpa akun pengguna, sehingga penonton harus menyimpan tautan pembayaran atau e-tiket secara manual.
  2. Risiko kesalahan pencatatan kuota kursi (*overselling*) saat beberapa penonton memesan kategori tiket yang sama secara bersamaan, serta kuota tertahan oleh pesanan yang tidak pernah dibayar.
  3. Kebutuhan validasi bukti transfer yang terpusat agar admin mudah memverifikasi pembayaran, sekaligus mencegah penggunaan ulang (*replay/duplicate scan*) E-Tiket QR saat penonton masuk ke gedung pementasan.
- **Rumusan Masalah:**
  1. Bagaimana merancang arsitektur sistem E-Ticketing berbasis web yang menerapkan isolasi hak akses (RBAC) tegas antara Penonton, Admin, dan Petugas Gate?
  2. Bagaimana menjaga integritas stok kuota tiket secara atomik, mengembalikan kuota pesanan kedaluwarsa secara otomatis, serta mencegah pemindaian ganda di pintu teater?
  3. Bagaimana mengelola siklus hidup pertunjukan, sinkronisasi status secara real-time tanpa refresh manual, dan menyajikan dasbor analitik serta laporan transaksi bagi pengelola?
- **Tujuan & Manfaat:** Menyediakan platform pemesanan tiket teater resmi yang terstruktur dari pendaftaran akun hingga check-in pintu masuk, menekan kesalahan kuota dan verifikasi, serta mendokumentasikan pengelolaan proyek berbasis 3 Sprint.

### Bab II: Tinjauan Pustaka / Landasan Teori
Daftar teknologi dan konsep rekayasa perangkat lunak yang benar-benar diimplementasikan dalam proyek:
- **Next.js 16 (App Router, Server Actions, Proxy Middleware):** Pemisahan Server Components dan Client Components, eksekusi mutasi aman lewat Server Actions, serta pencegahan akses rute di level edge/server melalui `src/proxy.ts` (konvensi middleware terbaru di Next.js 16).
- **Drizzle ORM & LibSQL (Turso SQLite):** ORM bertipe aman (*type-safe*) dengan dukungan transaksi ACID (`db.transaction`) serta constraint tingkat basis data (`CHECK`, `FOREIGN KEY`, `UNIQUE INDEX`).
- **Autentikasi Stateless & Keamanan Kata Sandi:** JWT (HMAC-SHA256) dibangun mandiri menggunakan Web Crypto API (`crypto.subtle`) dalam cookie `HttpOnly` (`SameSite=Strict`), hashing kata sandi menggunakan `bcryptjs` (12 salt rounds), dan token reset password satu kali pakai berbasis hash `SHA-256` (`node:crypto`).
- **Role-Based Access Control (RBAC):** Pembatasan sumber daya berdasarkan peran (`ADMIN`, `GATE`, `CUSTOMER`).
- **Atomic Concurrency Control:** Pengurangan kuota kondisional di SQL (`stock_quota >= qty`) untuk mencegah kondisi balapan (*race condition*).
- **Anti-Replay QR Check-In:** Pencatatan indeks lembar tiket unik pada tabel log (`UNIQUE(transaction_id, ticket_index)`).
- **Manajemen Proyek Agile / Sprint:** Iterasi kerja dalam 3 Sprint (Pondasi & Auth, Alur Transaksi & Dashboard, UI Publik & Audit Keamanan).

### Bab III: Metode Penelitian & Manajemen Proyek
- **Metodologi Pengembangan:** Pengembangan iteratif berbasis Sprint (3 Sprint):
  - **Sprint 1 (Pondasi Sistem, Skema DB, Auth & Design System):** Penambahan kolom `phone` pada `users` dan `user_id` pada `transactions`, konfigurasi JWT & `proxy.ts`, serta implementasi design system White Neomorphism, Lenis, dan Framer Motion.
  - **Sprint 2 (Auth UI, User Dashboard & Perbaikan Checkout-Payment):** Halaman `/login` dan `/register` terpadu dengan pemilih portal, `/dashboard` penonton, auto-fill data saat checkout, serta halaman `/payment/[id]` dan `/e-tiket/[id]`.
  - **Sprint 3 (UI Publik, Sinkronisasi Siklus Event, Audit Keamanan & QA):** Penyelarasan status event otomatis, fitur lupa/reset password via SMTP, fitur real-time cross-tab & silent polling, dasbor Admin bergaya Overview, serta verifikasi `eslint`, `tsc --noEmit`, dan `next build`.
- **Manajemen Risiko Teknis & Mitigasi Nyata pada Proyek:**
  1. *Race condition kuota habis* -> Mitigasi dengan transaksi atomik SQL `WHERE stock_quota >= qty`.
  2. *Kuota menggantung tidak dibayar* -> Mitigasi dengan fungsi `expireStalePendingTransactions()` yang otomatis membatalkan order `pending_payment` > 24 jam dan mengembalikan stok.
  3. *Duplikasi pemindaian tiket di pintu* -> Mitigasi dengan `uniqueIndex` `(transaction_id, ticket_index)` pada tabel `ticket_scans`.
  4. *Modal terperangkap di dalam kartu yang memiliki CSS transform* -> Mitigasi dengan React `createPortal(..., document.body)` pada seluruh komponen modal (`BaseModal`, `ConfirmModal`, `SuccessModal`, `AlertModal`).

### Bab IV: Hasil Penelitian dan Pembahasan
*(Seluruh rincian teknis, daftar aktor, fitur, skema basis data, rute, logika bisnis, dan spesifikasi UML dijabarkan lengkap pada Bagian 3 hingga Bagian 8 di bawah dokumen ini).*

### Bab V: Penutup
- **Kesimpulan (berbasis implementasi aktual):** Sistem E-Ticketing LTC Indonesia berhasil dibangun menggunakan Next.js 16.2.6, React 19, Drizzle ORM, dan Turso LibSQL; mendukung 4 peran/aktor (Guest, Customer, Admin, Gate Staff), alur reservasi kuota atomik 24 jam, verifikasi bukti bayar berbasis Cloudinary + notifikasi email SMTP, check-in QR anti-duplikasi per lembar tiket, serta pembaruan antarmuka otomatis tanpa muat ulang halaman.
- **Saran Pengembangan Lanjutan:** Integrasi payment gateway otomatis (webhook QRIS/VA real-time) agar verifikasi tidak lagi bergantung pada pengecekan manual admin, serta notifikasi WhatsApp otomatis saat e-tiket terbit.

---

## 3. Tech Stack & Spesifikasi Lingkungan (Berdasarkan `package.json`)

| Kategori | Teknologi / Library | Versi | Fungsi pada Sistem |
| :--- | :--- | :--- | :--- |
| **Framework Utama** | Next.js (App Router & Turbopack) | `16.2.6` | Fullstack React framework, SSR, Server Actions, API Routes, dan `src/proxy.ts`. |
| **UI Library & Bahasa** | React & React DOM / TypeScript | `19.2.4` / `^5` | Pembangunan antarmuka komponen interaktif dan pemeriksaan tipe statis. |
| **Styling & Tipografi** | Tailwind CSS v4 (`@tailwindcss/postcss`) | `^4` | Utilitas CSS modern, token White Neomorphism, plus Google Fonts (`Playfair Display`, `Plus Jakarta Sans`, `JetBrains Mono`). |
| **Database & ORM** | Turso LibSQL (`@libsql/client`) + Drizzle ORM | `^0.17.3` / `^0.45.2` | Penyimpanan cloud SQLite terdistribusi dan kueri relasional aman tipe. |
| **Keamanan & Auth** | Web Crypto API + `bcryptjs` | Built-in / `^3.0.3` | Pembuatan & verifikasi JWT HMAC-SHA256 dalam cookie HttpOnly (`ltc_admin_session`) serta hashing password (12 rounds). |
| **Media Storage** | Cloudinary | `^2.10.0` | Upload dan optimasi otomatis gambar poster event, QRIS, dan bukti transfer (`ltc-ticketing/payment-proofs`, maks 5 MB). |
| **Email Service** | Nodemailer (Gmail SMTP) | `^8.0.10` | Pengiriman instruksi pembayaran, e-tiket pasca-verifikasi, notifikasi penolakan/pembatalan, dan tautan reset password. |
| **QR Code & Scanner** | `qrcode.react` & `@yudiel/react-qr-scanner` | `^4.2.0` / `^2.6.0` | Generasi QR unik per lembar tiket (`{orderId}-{ticketNumber}`) dan pemindaian kamera real-time di Gate. |
| **Visualisasi Data** | Recharts | `^3.8.1` | Grafik Area (`Tren Waktu` & `Per Event`) serta Donut Chart status transaksi di Admin Overview. |
| **Animasi & Scroll** | `framer-motion`, `lenis`, `swiper` | `^14.14.0`, `^1.3.30`, `^12.1.4` | Transisi halaman bawah-ke-atas, scroll halus, parallax ringan, animasi angka (`CountingNumber`), dan slider ulasan. |
| **Export Laporan** | `xlsx` | `^0.18.5` | Ekspor data transaksi terfilter ke format spreadsheet Excel (`.xlsx`). |
| **Ikon & Utilitas** | `lucide-react`, `@paralleldrive/cuid2` | `^1.16.0`, `^3.3.0` | Ikon antarmuka dan generator ID unik CUID2. |

---

## 4. Daftar Aktor & Matriks Hak Akses (RBAC)

Sistem membagi pengguna ke dalam **4 kategori aktor** (1 tidak terautentikasi + 3 role tersimpan di kolom `users.role` dengan constraint `IN ('ADMIN', 'GATE', 'CUSTOMER')`):

| Aktor | Role DB / JWT | Rute yang Diizinkan | Rute yang Ditolak / Dialihkan |
| :--- | :--- | :--- | :--- |
| **1. Pengunjung (Guest)** | Tidak memiliki sesi | `/`, `/tiket`, `/login`, `/register`, `/lupa-password`, `/reset-password`, `/admin/login`, `/tentang-kami`, `/cara-pesan-tiket`, `/kebijakan-privasi`, `/syarat-ketentuan`, `/pusat-bantuan`, `/kontak` | Mengakses `/dashboard`, `/checkout/*`, `/payment/*`, `/e-tiket/*` dialihkan ke `/login?from=...`; mengakses `/admin/*` dialihkan ke `/admin/login?from=...`; mengakses `/api/admin/*` menerima HTTP `401 Unauthorized`. |
| **2. Penonton (`CUSTOMER`)** | `CUSTOMER` (`customer`) | Seluruh halaman publik + `/tiket`, `/checkout/[id]`, `/payment/[id]`, `/e-tiket/[id]`, `/dashboard` (hanya untuk pesanan miliknya sendiri) | Dilarang mengakses `/admin/*` (dialihkan ke `/dashboard`) maupun `/api/admin/*` (HTTP `403 Forbidden`). Tidak dapat membuka pesanan/e-tiket milik penonton lain (anti-IDOR). |
| **3. Admin (`ADMIN`)** | `ADMIN` (`admin`) | Seluruh rute `/admin/*` (`/admin`, `/admin/transactions`, `/admin/events`, `/admin/payment-methods`, `/admin/scanner`) & `/api/admin/*` (`stats`, `transactions`, `export`) | Dibatasi masuk ke area belanja penonton (`/tiket`, `/dashboard`, `/checkout/*`, `/payment/*`, `/e-tiket/*`) dan otomatis diarahkan ke `/admin`. |
| **4. Petugas Pintu (`GATE`)** | `GATE` (`gate`) | Khusus `/admin/scanner`, `/admin/login`, `/api/auth/logout` | Diblokir dari `/admin`, `/admin/transactions`, `/admin/events`, `/admin/payment-methods` (dialihkan ke `/admin/scanner`), serta menerima `403 Forbidden` pada `/api/admin/*`. Di UI sidebar, menu selain Scan Tiket terkunci (*locked*). |

---

## 5. Rincian Fitur Lengkap Sistem

### A. Portal Publik (Guest & Penonton)
1. **Landing Page (`/`)**:
   - Hero section dengan informasi jumlah jadwal pertunjukan aktif dan total sisa kursi secara real-time (`CountingNumber`).
   - **Alur Pesan (3 Langkah)**: Visualisasi garis konektor 3 langkah terstruktur (`01 Masuk Akun Penonton`, `02 Pilih Pertunjukan & Bayar`, `03 Akses E-Tiket QR`).
   - **Keunggulan Sistem (6 Grid 3D)**: 6 kartu keunggulan dengan ikon 3D HTML/CSS berlapis (Akun & Dashboard, Jadwal & Kuota Live, QRIS/Transfer & Timer 24 Jam, Verifikasi Admin & Email, E-Tiket QR & Cetak PDF, Gate Scanner Terintegrasi).
   - **Katalog Teaser, Tim Pengembang, Ulasan Penonton Terkurasi, & FAQ**: Carousel tim pengembang, slider ulasan terkurasi statis, serta akordeon Tanya Jawab.
2. **Katalog Jadwal Pertunjukan (`/tiket`)**:
   - Tab pemisah **`Jadwal Aktif`** (acara mendatang yang belum diarsipkan) dan **`Telah Berlalu`** (acara yang tanggalnya sudah lewat sebagai arsip tampilan non-transaksi).
   - Pencarian judul pertunjukan real-time serta modal detail pertunjukan (`EventDetailModal`) berisi sinopsis, tanggal/jam, kategori harga & sisa kuota.
   - Jika pengguna belum login lalu menekan tombol pesan tiket, muncul `LoginRequiredModal` yang mengarahkan ke `/login?from=/checkout/[id]`.
3. **Halaman Informasi Statis**: `/tentang-kami`, `/cara-pesan-tiket`, `/kebijakan-privasi`, dan `/syarat-ketentuan` (serta `/pusat-bantuan` & `/kontak` yang terintegrasi ke `#faq` dan Footer, serta `/tulis-ulasan` & `/admin/testimonials` yang dinonaktifkan/redirect bersih).

### B. Autentikasi & Pemulihan Akun
1. **Login & Registrasi Terpadu (`/login`, `/register`, `/admin/login`)**:
   - Komponen `AuthDoubleSlider` bergaya dual-mode dengan tab pemilih portal pada `/login`: **Penonton (`customer`)** dan **Staff Admin / Gate (`staff`)** agar pengujian dan penggunaan jelas sekaligus tetap diawasi oleh RBAC `src/proxy.ts` dan `/api/auth/login`.
   - Registrasi akun Penonton menyimpan nama, email (unik), nomor WhatsApp, dan password ter-hash `bcryptjs`.
2. **Lupa & Atur Ulang Kata Sandi (`/lupa-password`, `/reset-password`)**:
   - Mengirim tautan reset unik (berlaku 30 menit, cooldown permintaan 60 detik per akun) melalui email SMTP Nodemailer dengan respon netral untuk mencegah *email enumeration*.
   - Token mentah dikirim di URL, sedangkan di database hanya disimpan hash `SHA-256`-nya dan otomatis ditandai terpakai (`used_at`) setelah password diubah.

### C. Fitur Penonton (`CUSTOMER`)
1. **Checkout & Pembuatan Pesanan (`/checkout/[id]`)**:
   - Form otomatis terisi dari sesi user (nama, email read-only dari akun login, nomor WhatsApp dari profil).
   - Pemilihan kategori tiket, jumlah tiket (1 hingga maks 10 tiket per transaksi), metode pembayaran aktif, ringkasan biaya, serta modal konfirmasi pesanan sebelum pengiriman.
2. **Pembayaran & Unggah Bukti (`/payment/[id]`)**:
   - Menampilkan instruksi spesifik sesuai tipe metode (`bank_transfer`, `qris`, atau `e_wallet`), nomor rekening dengan tombol salin, gambar QRIS, serta hitung mundur batas waktu 24 jam (`PaymentTimer`).
   - Unggah bukti pembayaran (JPG/PNG/PDF maks 5 MB) ke Cloudinary dan ubah status menjadi `pending_verification`.
   - Pembatalan pesanan mandiri selama status masih `pending_payment` dengan modal konfirmasi yang langsung mengembalikan kuota tiket.
3. **Dashboard Penonton (`/dashboard`)**:
   - Tata letak 2 kolom dengan kanopi header melengkung (`#0b1324`) yang tumpang-tindih dengan kartu atas dan kolom kiri *smart-sticky*.
   - **Statistik Pesanan** dengan 4 diagram lingkaran Neomorphism (`NeuStatGauge`) yang terbagi saling eksklusif (`Tiket Aktif + Menunggu + Selesai + Batal/Tolak = Total Pesanan`), progres `Status Check-in Gate`, mode tampilan **`Kartu`** dan **`Daftar`**, filter kategori, pencarian pesanan, serta tab **Profil & Keamanan** (ubah nama/WhatsApp dan ganti kata sandi).
4. **E-Tiket QR & Cetak PDF (`/e-tiket/[id]`)**:
   - Hanya terbuka jika pesanan berstatus `verified`.
   - Merender 1 kartu *boarding pass* tersendiri untuk setiap lembar tiket (`1..ticketQuantity`) dengan QR Code unik bernilai `{orderId}-{ticketNumber}`, indikator langsung apakah lembar tiket tersebut sudah dipindai di Gate beserta waktu scan, serta tombol cetak ke PDF.

### D. Fitur Panel Pengelola (`ADMIN` & `GATE`)
1. **Sidebar Light Neomorphism & Navigasi**: Pencarian modul, tombol ciutkan sidebar desktop, penguncian menu non-scanner untuk role `gate`, serta transisi antarhalaman bawah-ke-atas (`template.tsx`).
2. **Overview (`/admin`)**:
   - Filter periode laporan (Bulan & Tahun) dan **Ekspor Excel (`.xlsx`)**.
   - 4 Kartu KPI dengan animasi angka (`CountingNumber` Plus Jakarta Sans): Total Pendapatan Terverifikasi, Tiket Valid vs Total Dipesan, Menunggu Verifikasi Admin, dan E-Tiket Sudah Check-in.
   - **Grafik Area Tren Pendapatan** (`Tren Waktu` per hari/bulan dan `Per Event` menggunakan kurva area Recharts) serta **Donut Chart Neomorphism** distribusi 5 status transaksi.
3. **Kelola Tiket & Transaksi (`/admin/transactions`)**:
   - Tampilan ganda **`Kartu`** dan **`Daftar`**, pencarian nama/ID/event, filter 5 status, pratinjau gambar bukti transfer ukuran penuh, serta tombol **Verifikasi** (mengirim E-Tiket HTML ke email pembeli) dan **Tolak** (mengembalikan kuota tiket atomik + email notifikasi).
4. **Kelola Event (`/admin/events`)**:
   - Tampilan ganda **`Kartu`** dan **`Daftar`**, tab **`Semua`**, **`Aktif`**, **`Selesai & Arsip`**, dan **`Disembunyikan`**, pencarian judul, modal Tambah/Edit Event lengkap dengan upload poster Cloudinary dan daftar kategori tiket (harga + kuota).
   - Aturan siklus event terintegrasi: event yang tanggalnya sudah lewat (`showDate < now`) otomatis masuk status **Selesai & Arsip**; event yang memiliki transaksi (`txCount > 0`) dilindungi foreign key `RESTRICT` sehingga tidak dapat dihapus permanen (untuk jadwal mendatang tersedia fitur **Arsipkan / Pulihkan**, dan mengubah tanggal ke masa depan otomatis mengaktifkan ulang event).
5. **Metode Pembayaran (`/admin/payment-methods`)**:
   - CRUD penuh metode `bank_transfer`, `qris` (upload gambar QRIS ke Cloudinary), dan `e_wallet`, lengkap dengan toggle `Aktif/Nonaktif` dan mode tampilan **`Kartu`** serta **`Daftar`**.
6. **Scan Tiket / Gate Scanner (`/admin/scanner`)**:
   - Tersedia untuk `admin` dan `gate`. Mendukung pemindaian kamera real-time (`@yudiel/react-qr-scanner`) maupun input manual ID QR dengan umpan balik valid/gagal instan dan pencegahan check-in ganda (*anti-replay*).

---

## 6. Skema Basis Data (7 Tabel Inti + 1 Tabel Legacy)

Didefinisikan pada `src/db/schema.ts` menggunakan Drizzle SQLite (`sqliteTable`):

1. **`users`**
   - `id` (`TEXT`, PK, Not Null)
   - `name` (`TEXT`, Not Null)
   - `email` (`TEXT`, Not Null, Unique, `CHECK email LIKE '%@%.%'`)
   - `role` (`TEXT`, Not Null, `CHECK role IN ('ADMIN', 'GATE', 'CUSTOMER')`)
   - `phone` (`TEXT`, Nullable)
   - `password` (`TEXT`, Nullable - wajib bagi Admin, Gate, dan Customer terdaftar)
   - `created_at` (`INTEGER` Timestamp, Not Null)
2. **`events`**
   - `id` (`TEXT`, PK, Not Null)
   - `title` (`TEXT`, Not Null, `CHECK LENGTH(title) > 0`)
   - `description` (`TEXT`, Nullable)
   - `poster_url` (`TEXT`, Nullable)
   - `show_date` (`INTEGER` Timestamp, Not Null)
   - `is_archived` (`INTEGER` Boolean, Default `false`, Not Null)
   - `created_at` (`INTEGER` Timestamp, Not Null)
3. **`tickets`**
   - `id` (`TEXT`, PK, Not Null)
   - `event_id` (`TEXT`, FK -> `events.id`, `ON DELETE CASCADE`, Not Null)
   - `category_name` (`TEXT`, Not Null)
   - `price` (`INTEGER`, Not Null, `CHECK price >= 0`)
   - `stock_quota` (`INTEGER`, Not Null, `CHECK stock_quota >= 0`)
4. **`transactions`**
   - `id` (`TEXT`, PK, Format: `ORD-{timestamp}-{7chars}`)
   - `user_id` (`TEXT`, FK -> `users.id`, `ON DELETE SET NULL`, Nullable)
   - `event_id` (`TEXT`, FK -> `events.id`, `ON DELETE RESTRICT`, Not Null)
   - `customer_name` (`TEXT`, Not Null)
   - `customer_email` (`TEXT`, Not Null, `CHECK customer_email LIKE '%@%.%'`)
   - `customer_whatsapp` (`TEXT`, Not Null)
   - `ticket_category` (`TEXT`, Not Null)
   - `ticket_quantity` (`INTEGER`, Not Null, `CHECK ticket_quantity >= 1`)
   - `total_amount` (`INTEGER`, Not Null, `CHECK total_amount >= 0`)
   - `payment_method` (`TEXT`, Not Null, Default `'bank_transfer'`)
   - `payment_proof_url` (`TEXT`, Nullable)
   - `status` (`TEXT`, Not Null, Default `'pending_payment'`, `CHECK status IN ('pending_payment', 'pending_verification', 'verified', 'rejected', 'cancelled')`)
   - `created_at` (`INTEGER` Timestamp, Not Null)
5. **`payment_methods`**
   - `id` (`TEXT`, PK, Not Null)
   - `name` (`TEXT`, Not Null, `CHECK LENGTH(name) > 0`)
   - `type` (`TEXT`, Not Null, `CHECK type IN ('qris', 'bank_transfer', 'e_wallet')`)
   - `instruction` (`TEXT`, Not Null)
   - `account_number` (`TEXT`, Nullable)
   - `account_name` (`TEXT`, Nullable)
   - `qr_image_url` (`TEXT`, Nullable)
   - `is_active` (`INTEGER` Boolean, Default `true`, Not Null)
   - `created_at` (`INTEGER` Timestamp, Not Null)
6. **`ticket_scans`** *(Log Check-in Anti-Replay)*
   - `id` (`TEXT`, PK, Not Null)
   - `transaction_id` (`TEXT`, FK -> `transactions.id`, `ON DELETE CASCADE`, Not Null)
   - `ticket_index` (`INTEGER`, Not Null - lembar ke-1 s.d. `ticket_quantity`)
   - `scanned_by` (`TEXT`, Not Null - email staff pemeriksa)
   - `scanned_at` (`INTEGER` Timestamp, Not Null)
   - Constraint: `UNIQUE INDEX ticket_scans_tx_idx_unique (transaction_id, ticket_index)`
7. **`password_reset_tokens`**
   - `id` (`TEXT`, PK, Not Null)
   - `user_id` (`TEXT`, FK -> `users.id`, `ON DELETE CASCADE`, Not Null)
   - `token_hash` (`TEXT`, Unique, Not Null - hasil SHA-256 token mentah)
   - `expires_at` (`INTEGER` Timestamp, Not Null - berlaku 30 menit)
   - `used_at` (`INTEGER` Timestamp, Nullable)
   - `created_at` (`INTEGER` Timestamp, Not Null)
8. **`testimonials`** *(Tabel Legacy pada skema database; saat ini ulasan di landing page menggunakan data kurasi statis di frontend sementara rute pengiriman/moderasi ulasan telah dinonaktifkan).*

---

## 7. Daftar Endpoint API & Server Actions

### API Routes (`src/app/api/**`)
| Endpoint | Method | Akses | Fungsi |
| :--- | :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Publik | Validasi email/username & password (`bcryptjs`), pengecekan portal (`customer`/`staff`), terbitkan JWT di cookie `ltc_admin_session`. |
| `/api/auth/logout` | `POST` | Terautentikasi | Menghapus cookie sesi `ltc_admin_session`. |
| `/api/auth/session` | `GET` | Publik | Mengembalikan ringkasan user yang sedang login (`null` jika belum login). |
| `/api/admin/stats` | `GET` | `admin` | Menghitung KPI total tiket, tiket terverifikasi, tiket ter-scan, pending verifikasi, pendapatan, distribusi status, pendapatan per event, dan `revenueTrend` kronologis (`?month=&year=`). |
| `/api/admin/transactions` | `GET` | `admin` | Menjalankan `expireStalePendingTransactions()` lalu mengembalikan seluruh transaksi join judul event urut terbaru. |
| `/api/admin/export` | `GET` | `admin` | Mengambil data transaksi terfilter bulan/tahun untuk diunduh klien dalam format `.xlsx`. |

### Server Actions (`src/actions/**`)
- `authActions.ts`: `getCurrentSession()`, `requireSession()`, `registerCustomerAction()`, `logoutAction()`.
- `passwordResetActions.ts`: `requestPasswordResetAction()`, `validateResetTokenAction()`, `resetPasswordAction()`.
- `userActions.ts`: `updateProfileAction()`, `changePasswordAction()`.
- `eventActions.ts`: `addEvent()`, `updateEvent()`, `deleteEvent()`, `toggleArchiveEvent()`, `syncCompletedEventsArchive()`.
- `transactionActions.ts`: `expireStalePendingTransactions()`, `createTransaction()`, `getTransactionById()`, `cancelTransaction()`.
- `uploadActions.ts`: `uploadPaymentProof()`, `uploadPosterImage()`, `uploadQrisImage()`.
- `adminActions.ts`: `verifyPayment()`, `rejectPayment()`.
- `scanActions.ts`: `verifyTicket()`.
- `paymentMethodActions.ts`: `getPaymentMethods()`, `getActivePaymentMethods()`, `createPaymentMethod()`, `updatePaymentMethod()`, `togglePaymentMethodStatus()`, `deletePaymentMethod()`.

---

## 8. Alur Logika Bisnis Detail (Bahan Diagram UML)

### Alur 1: Pemesanan & Penguncian Kuota Atomik (`createTransaction`)
1. Sistem memvalidasi sesi user (`requireSession`) dan input form (nama min 2 karakter, WhatsApp 9-20 karakter, jumlah tiket bulat `1..10`).
2. Sistem memanggil `expireStalePendingTransactions()` untuk membatalkan pesanan `pending_payment` yang usianya > 24 jam dan mengembalikan kuota ke tabel `tickets`.
3. Sistem memverifikasi pertunjukan ada di `events`, tidak berstatus `isArchived`, dan `showDate >= now`, serta metode pembayaran berstatus `isActive = true`.
4. Harga satuan selalu diambil langsung dari tabel `tickets` di server (`serverTotalAmount = price * qty`), mengabaikan nominal yang dikirim klien untuk mencegah manipulasi harga.
5. Di dalam `db.transaction`:
   - Eksekusi `UPDATE tickets SET stock_quota = stock_quota - qty WHERE id = ? AND stock_quota >= qty`.
   - Jika tidak ada baris yang terbarui -> transaksi dibatalkan dan sistem mengembalikan error kuota tidak mencukupi.
   - Jika berhasil -> masukkan baris baru ke `transactions` dengan status `pending_payment`, `userId`, dan `orderId` berformat `ORD-...`.
6. Sistem mengirim email instruksi pembayaran via Gmail SMTP (non-blocking) lalu mengarahkan pengguna ke `/payment/[orderId]`.

### Alur 2: Unggah Bukti & Pembatalan Pesanan (`uploadPaymentProof` / `cancelTransaction`)
1. Validasi sesi dan kepemilikan order (anti-IDOR: hanya pemilik `userId` / email yang sama atau `admin` yang diizinkan).
2. Pastikan status masih `pending_payment` dan waktu saat ini belum melewati `createdAt + 24 jam`.
3. **Jika Unggah Bukti:** Validasi ukuran file maks 5 MB dan tipe `image/jpeg`, `image/jpg`, `image/png`, atau `application/pdf`; unggah ke folder Cloudinary `ltc-ticketing/payment-proofs`; ubah status menjadi `pending_verification`.
4. **Jika Dibatalkan Penonton:** Di dalam `db.transaction`, ubah status menjadi `cancelled` dengan guard `WHERE status = 'pending_payment'`, tambahkan kembali `ticketQuantity` ke `tickets.stock_quota`, dan kirim email notifikasi pembatalan.

### Alur 3: Verifikasi & Penolakan Pembayaran oleh Admin (`verifyPayment` / `rejectPayment`)
1. Wajib lolos `requireSession(['admin'])`.
2. **Jika Verifikasi (`verifyPayment`):** Pastikan status bukan `verified`/`cancelled` dan `paymentProofUrl` tidak kosong -> ubah status ke `verified` -> kirim email E-Tiket resmi berisi rincian pertunjukan dan tautan E-Tiket QR.
3. **Jika Tolak (`rejectPayment`):** Pastikan status `pending_payment` atau `pending_verification` -> dalam `db.transaction`, ubah status ke `rejected` dengan guard status agar tidak terjadi pengembalian kuota ganda (*double-refund*), kembalikan stok tiket ke `tickets.stock_quota`, dan kirim email notifikasi penolakan.

### Alur 4: Pemindaian E-Tiket QR Anti-Replay di Pintu Gate (`verifyTicket`)
1. Wajib lolos `requireSession(['admin', 'gate'])`.
2. Sistem mem-parsing QR berformat `{orderId}-{ticketIndex}` (misal `ORD-179647...-1`) dan memastikan `ticketIndex >= 1` serta `ticketIndex <= transaction.ticketQuantity`.
3. Pastikan transaksi ditemukan, statusnya `verified` ("Pembayaran Belum Lunas" jika belum), dan jadwal acara belum melewati masa tenggang `showDate + 24 jam`.
4. Periksa tabel `ticket_scans` (dilindungi constraint unik `UNIQUE(transaction_id, ticket_index)`):
   - Jika sudah pernah dipindai -> tolak dengan pesan `"Tiket sudah pernah digunakan pada {waktu} WIB"`.
   - Jika belum -> sisipkan log ke `ticket_scans` mencatat `scannedBy` (email petugas gate) dan `scannedAt`, lalu kembalikan status `Valid` beserta detail penonton.

### Alur 5: Siklus Hidup Pertunjukan & Sinkronisasi Admin-User
1. Event dengan `showDate < now` otomatis ditandai `isArchived = true` melalui `syncCompletedEventsArchive()`.
2. Di Admin (`/admin/events`), event lampau masuk tab **`Selesai & Arsip`** tanpa tombol arsip/pulihkan manual (jika `txCount === 0` boleh dihapus, jika punya transaksi hanya bisa **Edit** atau berstatus **Arsip Riwayat** karena FK `ON DELETE RESTRICT` melindungi riwayat transaksi). Jika Admin mengedit tanggal ke masa depan, `updateEvent()` otomatis mengatur `isArchived = false` sehingga event aktif kembali.
3. Di katalog User (`/tiket`), kueri menampilkan acara yang `showDate < now` (pada tab **`Telah Berlalu`**, tombol beli dikunci) serta acara mendatang dengan `isArchived = false` (pada tab **`Jadwal Aktif`**). Acara mendatang yang sengaja diarsipkan Admin (`Disembunyikan`) tidak tampil ke publik.

### Alur 6: Pembaruan Real-Time Tanpa Refresh (`LiveSync` & `BroadcastChannel`)
- Mutasi di tab manapun memanggil `notifyLiveSync(topic)` via browser `BroadcastChannel("ltc-realtime-sync")` sehingga tab lain pada browser yang sama langsung menyegarkan datanya secara instan.
- Komponen `useLiveRefresh` / `<LiveSync />` juga melakukan sinkronisasi senyap setiap `6` detik (khusus saat tab terlihat/aktif dan online) serta langsung memicu sinkronisasi saat tab kembali difokuskan (`visibilitychange`/`focus`), sambil menjeda `router.refresh()` ketika modal/dialog sedang terbuka agar tidak mengganggu input pengguna.

---

## 9. Ringkasan Spesifikasi untuk Pembuatan Diagram UML (Prompt Siap Pakai)

Gunakan daftar entitas dan interaksi berikut saat meminta Gemini menyusun diagram UML:

1. **Use Case Diagram:**
   - **Aktor:** `Pengunjung (Guest)`, `Penonton (Customer)`, `Admin`, `Petugas Gate (Gate Staff)`. *(Catatan: `Admin` dapat mewarisi/mengakses Use Case milik `Gate Staff` pada fitur Scan Tiket).*
   - **Use Case Utama:**
     - `Guest`: Lihat Beranda & FAQ, Jelajahi Katalog Pertunjukan (`/tiket`), Registrasi Akun (`/register`), Login (`/login`), Ajukan Lupa Password & Reset Password.
     - `Customer`: Login (`<<include>>`), Pesan Tiket & Pilih Kursi (`/checkout/[id]`), Unggah Bukti Pembayaran (`/payment/[id]`), Batalkan Pesanan Pending, Pantau Dashboard & Statistik Tiket (`/dashboard`), Lihat & Cetak E-Tiket QR (`/e-tiket/[id]`), Ubah Profil & Kata Sandi.
     - `Admin`: Login Staff, Lihat Overview Analitik & Grafik, Ekspor Laporan Excel (`.xlsx`), Verifikasi Pembayaran (`<<include>>` Kirim Email E-Tiket), Tolak Pembayaran (`<<include>>` Kembalikan Kuota), Kelola Event & Kategori Tiket (CRUD + Arsip), Kelola Metode Pembayaran (CRUD + Toggle Aktif), Scan Tiket QR.
     - `Gate Staff`: Login Staff, Scan Tiket QR (Kamera / Input Manual) (`<<include>>` Validasi Anti-Replay).
2. **State Machine Diagram Status Transaksi (`transactions.status` + `ticket_scans`):**
   - `[*] -> pending_payment` (saat `createTransaction` sukses & kuota berkurang).
   - `pending_payment -> pending_verification` (user unggah bukti bayar < 24 jam).
   - `pending_payment -> cancelled` (dibatalkan user atau auto-expire > 24 jam -> kuota dikembalikan).
   - `pending_payment -> rejected` (ditolak admin -> kuota dikembalikan).
   - `pending_verification -> verified` (diverifikasi admin -> kirim email E-Tiket & buka QR).
   - `pending_verification -> rejected` (ditolak admin -> kuota dikembalikan).
   - Pada state `verified`: setiap lembar tiket `1..N` berpindah dari `Siap Check-in Gate` -> `Sudah Dipindai` setelah tercatat di `ticket_scans`.
3. **Class Diagram / ERD:** Menggunakan 7 tabel inti pada Bagian 6 (`users` 1--* `transactions`, `users` 1--* `password_reset_tokens`, `events` 1--* `tickets`, `events` 1--* `transactions`, `transactions` 1--* `ticket_scans`, plus tabel referensi `payment_methods`).
4. **Deployment Diagram:**
   - **Client Device (Desktop/Mobile Browser):** Next.js Hydrated React UI, Lenis, Framer Motion, Recharts, QR Scanner WebRTC, `BroadcastChannel`.
   - **Vercel Cloud (Serverless Node.js Runtime):** Next.js 16 App Router, `src/proxy.ts` RBAC Edge/Middleware, Server Actions, API Routes.
   - **External Services:** Turso Cloud (LibSQL/SQLite Database), Cloudinary (CDN Penyimpanan Gambar & Bukti Bayar), Gmail SMTP Server (Nodemailer Dispatch).
