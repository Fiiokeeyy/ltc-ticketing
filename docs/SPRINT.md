# 📅 SPRINT ROADMAP & WORK BREAKDOWN

## E-Ticketing LTC Indonesia — Revamp v2.0

---

## 👥 Tim & Tanggung Jawab (RACI)

| Nama | Peran | Fokus Utama |
| :--- | :--- | :--- |
| **Aufa Wafi** | Lead Architecture & Backend Flow | Skema Drizzle DB, Auth (`bcryptjs` + JWT), `src/proxy.ts` RBAC, Server Actions, Alur Checkout-to-Dashboard & Keamanan |
| **Ivandhika Satria** | UI/UX, Motion & 3D Engineering | Design System Neomorphism (`globals.css`), Lenis Scroll, Framer Motion, Parallax, CSS 3D Cards, Beranda & `/tiket` |
| **Wahyu Hidayat** | Pages, Dashboard & QA Verification | Halaman `/login`, `/register`, `/dashboard`, Halaman Statis (`/tentang-kami`, `/kebijakan-privasi`, `/kontak`, dll), QA & Build Check |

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
- * [ ] Tambah kolom `phone` di `users` dan `userId` (nullable FK) di `transactions` (`src/db/schema.ts`)
- * [ ] Jalankan `npx drizzle-kit push` & verifikasi kompatibilitas data lama
- * [ ] Perbarui `src/lib/auth.ts` (helper `getSessionUser()` & payload lengkap)
- * [ ] Perbarui `src/proxy.ts` untuk proteksi `/dashboard/*`, `/checkout/*`, `/payment/*`, `/e-tiket/*` (wajib login) dan RBAC `CUSTOMER`, `ADMIN`, `GATE`

### Task 2: Auth & User Profile Actions
- **PIC:** Aufa Wafi
- **Reviewer:** Ivandhika Satria
- * [ ] Buat `registerCustomerAction` & perbarui `loginAction` untuk multi-role
- * [ ] Buat `updateProfileAction` & `changePasswordAction`
- * [ ] Hubungkan `createTransaction` dengan `userId` user yang sedang login

### Task 3: Design System Neomorphism, Lenis & Motion Primitives
- **PIC:** Ivandhika Satria
- **Reviewer:** Aufa Wafi
- * [ ] Install `framer-motion` dan `lenis`
- * [ ] Tambahkan token & utility classes Neomorphism di `src/app/globals.css`
- * [ ] Buat `LenisProvider.tsx`, `MotionPrimitives.tsx` (`FadeIn`, `StaggerContainer`, `ParallaxLayer`), dan `Interactive3DCard.tsx`
- * [ ] Pasang `LenisProvider` & `<MotionConfig reducedMotion="user">` di layout

---

# 🎨 SPRINT 2: Auth Pages, User Dashboard & Perbaikan Alur Checkout

**Target:** Pengguna dapat mendaftar, masuk, memesan tiket dengan data terisi otomatis, memantau status pembayaran, dan mengakses e-tiket dari `/dashboard`.

### Task 4: Halaman Login & Register
- **PIC:** Wahyu Hidayat
- **Reviewer:** Aufa Wafi
- * [ ] Buat `AuthFormShell.tsx` bergaya Neomorphism + aksen 3D ringan
- * [ ] Buat halaman `/login` dengan validasi, toggle password, dan pesan error jelas
- * [ ] Buat halaman `/register` dengan validasi lengkap & auto-redirect ke `/dashboard`

### Task 5: User Dashboard (`/dashboard`)
- **PIC:** Wahyu Hidayat
- **Reviewer:** Aufa Wafi
- * [ ] Buat halaman `/dashboard` (Server Component + Client Tabs)
- * [ ] Tampilkan KPI ringkas (Tiket Aktif, Menunggu Pembayaran, Total Pesanan)
- * [ ] Tampilkan daftar pesanan dengan filter status & tombol cepat ke `/payment/[id]` dan `/e-tiket/[id]`
- * [ ] Sediakan tab Pengaturan Profil & Ganti Password

### Task 6: Perbaikan Alur Checkout, Payment & E-Tiket 3D
- **PIC:** Aufa Wafi
- **Reviewer:** Ivandhika Satria
- * [ ] Auto-fill form `/checkout/[id]` dari sesi user yang login (tamu diarahkan ke `/login` sebelum checkout)
- * [ ] Upgrade `ETicketCard.tsx` dengan efek 3D interaktif (`Interactive3DCard`) yang tetap print-friendly
- * [ ] Tambahkan navigasi balik ke `/dashboard` di halaman `/payment/[id]` dan `/e-tiket/[id]`

---

# ✨ SPRINT 3: Perombakan UI Publik, Halaman Statis Lengkap & QA

**Target:** Seluruh halaman publik tampil hidup dengan 3D, Neomorphism, Lenis, Framer Motion, dan Parallax yang ringan di device entry-level, serta semua halaman statis lengkap.

### Task 7: Perombakan Navbar, Footer & Beranda (`/`)
- **PIC:** Ivandhika Satria
- **Reviewer:** Wahyu Hidayat
- * [ ] Update `Navbar.tsx` (efek timbul/floating saat di-scroll, status login user, menu Dashboard, link halaman statis)
- * [ ] Update `Footer.tsx` dengan struktur link lengkap
- * [ ] Rombak `PageHero.tsx`, `WorkflowSection.tsx`, dan `src/app/page.tsx` dengan Parallax & 3D showcase

### Task 8: Perombakan Halaman Jadwal Pertunjukan (`/tiket`)
- **PIC:** Ivandhika Satria
- **Reviewer:** Aufa Wafi
- * [ ] Rombak `EventsGrid.tsx` dengan kartu 3D Neomorphic, filter, dan animasi stagger
- * [ ] Perhalus `EventDetailModal.tsx` dengan transisi Framer Motion

### Task 9: Kelengkapan Halaman Statis
- **PIC:** Wahyu Hidayat
- **Reviewer:** Ivandhika Satria
- * [ ] Buat halaman baru `/tentang-kami`
- * [ ] Buat halaman baru `/kebijakan-privasi`
- * [ ] Buat halaman baru `/kontak`
- * [ ] Perbarui `/cara-pesan-tiket`, `/pusat-bantuan`, `/syarat-ketentuan`, dan `/tulis-ulasan` ke desain baru

### Task 10: QA, Uji Performa Entry-Level & Production Build
- **PIC:** Wahyu Hidayat & Ivandhika Satria
- **Reviewer:** Aufa Wafi
- * [ ] Uji E2E: Register -> Login -> Checkout -> Payment -> Admin Verify -> E-Tiket -> Dashboard
- * [ ] Uji performa di DevTools CPU 4x slowdown & viewport mobile 360px
- * [ ] Pastikan `npm run lint` dan `npm run build` lulus tanpa error
