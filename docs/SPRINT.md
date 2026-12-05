# 📅 SPRINT ROADMAP & WORK BREAKDOWN

## E-Ticketing LTC Indonesia — Revamp v2.0

---

## 👥 Tim & Tanggung Jawab (RACI)

| Nama | Peran | Fokus Utama |
| :--- | :--- | :--- |
| **Aufa Wafi** | Lead Architecture & Backend Flow | Skema Drizzle DB, Auth (`bcryptjs` + JWT), `src/proxy.ts` RBAC, Server Actions, Alur Checkout-to-Dashboard & Keamanan |
 | **Ivandhika Satria** | UI/UX, Motion & 3D Engineering | Design System Neomorphism (`globals.css`), Lenis Scroll, Framer Motion, Parallax, Ikon 3D Isometrik, Beranda & `/tiket` |
| **Wahyu Hidayat** | Pages, Dashboard & QA Verification | Halaman `/login`, `/register`, `/dashboard`, Halaman Statis (`/tentang-kami`, `/kebijakan-privasi`, dll), QA & Build Check |

*(Catatan: Pembagian PIC di bawah bersifat fleksibel dan dapat disesuaikan oleh tim sesuai progres harian).*

---

## 🧭 Ringkasan Alur Kerja (3 Sprint)

```text
[SPRINT 1] Pondasi Sistem, Database, Auth & Design System (Neomorphism + Motion)
     │
     ▼
[SPRINT 2] Halaman Login/Register, User Dashboard & Perbaikan Alur Checkout-Payment
     │
     ▼
[SPRINT 3] Perombakan UI Publik (3D + Parallax), Halaman Statis Lengkap & QA Entry-Level
```

---

# 🚀 SPRINT 1: Pondasi Sistem, Database, Auth & Design System

**Target:** Skema DB siap untuk Customer Auth, proteksi route di `src/proxy.ts` lengkap, dan komponen inti Neomorphism + Motion/Lenis/3D tersedia.

### Task 1: Update Skema Database & Auth Core
- **PIC:** Aufa Wafi
- **Reviewer:** Wahyu Hidayat
- * [x] Tambah kolom `phone` di `users` dan `userId` (nullable FK) di `transactions` (`src/db/schema.ts`)
- * [x] Migrasi skema DB LibSQL/Turso (`users.phone` & `transactions.user_id`) tanpa merusak data lama
- * [x] Perbarui `src/lib/auth.ts` (payload `userId`, `name`, `email`, `role`) dan tambah `getCurrentSession()` di `src/actions/authActions.ts`
- * [x] Perbarui `src/proxy.ts` untuk proteksi `/dashboard/*`, `/checkout/*`, `/payment/*`, `/e-tiket/*` (wajib login) dan RBAC `CUSTOMER`, `ADMIN`, `GATE`

### Task 2: Auth & User Profile Actions
- **PIC:** Aufa Wafi
- **Reviewer:** Ivandhika Satria
- * [x] Buat `registerCustomerAction` & perbarui `/api/auth/login` untuk multi-role (`admin`, `gate`, `customer`)
- * [x] Buat `updateProfileAction` & `changePasswordAction` (`src/actions/userActions.ts`)
- * [x] Hubungkan `createTransaction` dengan `userId` user yang sedang login

### Task 3: Design System Neomorphism, Lenis & Motion Primitives
- **PIC:** Ivandhika Satria
- **Reviewer:** Aufa Wafi
- * [x] Install `framer-motion` dan `lenis`
- * [x] Tambahkan token & utility classes Neomorphism putih bersih (`.neu-out`, `.neu-sm`, `.neu-in`, `.neu-btn`, `.neu-btn-primary`) di `src/app/globals.css`
- * [x] Buat `LenisProvider.tsx`, `MotionPrimitives.tsx` (`FadeIn`, `StaggerContainer`, `ParallaxLayer`, `HighlighterWipe`, `CountingNumber`), `template.tsx`, dan `Theater3DIcons.tsx`
- * [x] Pasang `LenisProvider` & `<MotionConfig reducedMotion="user">` di `LayoutWrapper.tsx`

---

# 🎨 SPRINT 2: Auth Pages, User Dashboard & Perbaikan Alur Checkout

**Target:** Pengguna dapat mendaftar, masuk, memesan tiket dengan data terisi otomatis, memantau status pembayaran, dan mengakses e-tiket dari `/dashboard`.

### Task 4: Halaman Login & Register
- **PIC:** Wahyu Hidayat
- **Reviewer:** Aufa Wafi
- * [x] Buat `AuthDoubleSlider.tsx` bergaya Double-Slider Neomorphism + background teater + tombol Beranda di dalam kartu
- * [x] Buat halaman `/login` dengan validasi, toggle password, dan pesan error jelas
- * [x] Buat halaman `/register` dengan validasi lengkap & auto-redirect ke `/dashboard`

### Task 5: User Dashboard (`/dashboard`)
- **PIC:** Wahyu Hidayat
- **Reviewer:** Aufa Wafi
- * [x] Buat halaman `/dashboard` (Server Component + Client Tabs + Mobile App Bottom Nav & Bottom Sheet)
- * [x] Tampilkan KPI ringkas (Tiket Aktif, Menunggu Proses, Total Pesanan)
- * [x] Tampilkan daftar pesanan dengan filter status & tombol cepat ke `/payment/[id]` dan `/e-tiket/[id]`
- * [x] Sediakan tab Pengaturan Profil & Ganti Password

### Task 6: Perbaikan Alur Checkout, Payment & E-Tiket
- **PIC:** Aufa Wafi
- **Reviewer:** Ivandhika Satria
- * [x] Auto-fill form `/checkout/[id]` dari sesi user yang login + popup `LoginRequiredModal` saat tamu klik Pesan Tiket
- * [x] Upgrade `ETicketCard.tsx` bergaya Neomorphism solid yang tetap print-friendly
- * [x] Tambahkan navigasi balik ke `/dashboard` di halaman `/e-tiket/[id]`
- * [x] *(Temuan Audit)* Tambahkan navigasi balik ke `/dashboard` & alihkan redirect setelah upload bukti bayar di `/payment/[id]` ke `/dashboard`

---

# ✨ SPRINT 3: Perombakan UI Publik, Halaman Statis Lengkap & QA

**Target:** Seluruh halaman publik tampil hidup dengan 3D, Neomorphism, Lenis, Framer Motion, dan Parallax yang ringan di device entry-level, serta semua halaman statis lengkap.

### Task 7: Perombakan Navbar, Footer & Beranda (`/`)
- **PIC:** Ivandhika Satria
- **Reviewer:** Wahyu Hidayat
- * [x] Update `Navbar.tsx` (datar menyatu di atas, timbul Neomorphic saat scroll, scroll-spy section otomatis, popup tengah mobile untuk tamu/staff & bottom bar viewport-fixed khusus customer login)
- * [x] Update `Footer.tsx` (tagline pensil, kontak & ikon langsung di footer)
- * [x] Rombak `PageHero.tsx`, `WorkflowSection.tsx` (timeline terhubung garis tanpa card), `TeamSection.tsx` (Carousel + foto proporsional), `TestimonialSlider.tsx` (statis terkurasi), `FaqSection.tsx`, dan `src/app/page.tsx`

### Task 8: Perombakan Halaman Jadwal Pertunjukan (`/tiket`)
- **PIC:** Ivandhika Satria
- **Reviewer:** Aufa Wafi
- * [x] Rombak `EventsGrid.tsx` dengan kartu Neomorphic solid, pencarian, dan fallback poster 404
- * [x] Perbarui `EventDetailModal.tsx` agar memicu `LoginRequiredModal` jika user belum login

### Task 9: Kelengkapan Halaman Statis
- **PIC:** Wahyu Hidayat
- **Reviewer:** Ivandhika Satria
- * [x] Buat halaman baru `/tentang-kami`
- * [x] Buat halaman baru `/kebijakan-privasi`
- * [x] Integrasikan FAQ langsung di `#faq` Landing Page & info kontak langsung di Footer (`/pusat-bantuan` & `/kontak` redirect bersih)
- * [x] Perbarui `/cara-pesan-tiket` dan `/syarat-ketentuan` ke desain Neomorphism baru (serta redirect bersih `/tulis-ulasan` & `/admin/testimonials`)

### Task 10: QA, Security Audit & Verifikasi Build
- **PIC:** Wahyu Hidayat & Ivandhika Satria
- **Reviewer:** Aufa Wafi
- * [x] Verifikasi `npm run lint` dan `npx tsc --noEmit` lulus tanpa error (serta `npm run build` clean)
- * [x] *(Temuan Audit)* Terapkan perbaikan keamanan & business logic hasil audit (IDOR kepemilikan order, validasi harga & kuota atomik server-side, otorisasi admin/gate pada Server Actions, filter jadwal pertunjukan lewat, dan penyederhanaan form checkout)
- * [ ] Uji E2E penuh setelah perbaikan temuan audit diterapkan
