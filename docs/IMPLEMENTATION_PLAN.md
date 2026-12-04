# LTC Indonesia E-Ticketing — Implementation Plan

> **Goal:** Merombak desain UI/UX (3D, Neomorphism, Lenis Scroll, Framer Motion, Parallax yang ringan di device entry-level), memperbaiki alur sistem & autentikasi (Login, Register, User Dashboard), serta melengkapi halaman statis pada aplikasi Next.js 16 + Drizzle ORM ini.

## Tim Pengembang & Peran

| Nama | Peran | Tanggung Jawab Utama |
| :--- | :--- | :--- |
| **Aufa Wafi** | Lead Architecture & Backend Flow | Skema Drizzle DB, Auth (`bcryptjs` + JWT Web Crypto), `src/proxy.ts` RBAC, Server Actions & API routes, integrasi alur Checkout-to-Dashboard |
| **Ivandhika Satria** | UI/UX, Motion & 3D Engineering | Token Neomorphism (`globals.css`), `LenisProvider`, `MotionPrimitives`, `Interactive3DCard`, Parallax, perombakan Navbar/Footer/Home/EventsGrid/ETicketCard |
| **Wahyu Hidayat** | Pages, Dashboard & QA Verification | Halaman `/login`, `/register`, `/dashboard`, halaman statis (`/tentang-kami`, `/kebijakan-privasi`, `/kontak`, pembaruan `/pusat-bantuan` & `/cara-pesan-tiket`), serta verifikasi build & UAT |

---

## Global Constraints
- **Framework:** Next.js `16.2.6` (App Router), React `19.2.4`, Tailwind CSS `v4`.
- **Next.js 16 Rules:** Selalu cek `node_modules/next/dist/docs/` jika ada perubahan API/konvensi Next.js 16 (termasuk `src/proxy.ts`, `cookies()`, `params` async).
- **Database:** SQLite / LibSQL via Drizzle ORM (`src/db/schema.ts`). Perubahan skema harus backward-compatible dengan data transaksi eksisting.
- **Color & Typography Policy:** **Strict Solid Colors Only** (dilarang `bg-gradient-to-*` / gradasi). Kombinasi font teater: `Playfair Display` (Display/Judul) + `Plus Jakarta Sans` (UI/Body) + `JetBrains Mono` (Kode Tiket/Harga).
- **Auth Policy:** Wajib Login/Register untuk memesan tiket (`/checkout/*`, `/payment/*`, `/e-tiket/*`, `/dashboard/*`).
- **Performance Budget:** Tidak menggunakan library WebGL/Three.js berat di bundle utama. Efek 3D, Parallax, dan Framer Motion wajib GPU-composited (`transform`, `opacity`) dan menghormati `prefers-reduced-motion`.

---

# FASE 1: Pondasi Database, Auth & Design System

### Task 1: Update Skema Database & Helper Autentikasi
- **PIC:** Aufa Wafi
- **Reviewer:** Wahyu Hidayat
- **Files:**
  - Modify: `src/db/schema.ts`
  - Modify: `src/lib/auth.ts`
  - Modify: `src/proxy.ts`

- [ ] **Step 1:** Tambahkan kolom `phone` (nullable) pada tabel `users` dan kolom `userId` (nullable FK ke `users.id`) pada tabel `transactions` di `src/db/schema.ts`.
- [ ] **Step 2:** Push/migrasi skema database dengan `npx drizzle-kit push` dan verifikasi data lama tidak rusak.
- [ ] **Step 3:** Perbarui `src/lib/auth.ts` agar mendukung helper `getSessionUser()` (server-side read cookie + verify token) dan payload JWT mencakup `userId`, `name`, `email`, `role`.
- [ ] **Step 4:** Perbarui `src/proxy.ts` untuk memproteksi `/dashboard/:path*`, `/checkout/:path*`, `/payment/:path*`, dan `/e-tiket/:path*` (wajib login, jika belum login redirect ke `/login?from=...`) selain `/admin/:path*`, serta mengarahkan user yang sudah login dari `/login` atau `/register` ke halaman sesuai rolenya.

### Task 2: Auth Server Actions & API (Login, Register, Logout, Profile)
- **PIC:** Aufa Wafi
- **Reviewer:** Ivandhika Satria
- **Files:**
  - Modify: `src/actions/authActions.ts`
  - Modify: `src/app/api/auth/login/route.ts`
  - Modify: `src/app/api/auth/logout/route.ts`
  - Create/Modify: `src/actions/userActions.ts`

- [ ] **Step 1:** Implementasi `registerCustomerAction` (validasi email unik, hash password via `bcryptjs`, insert role `CUSTOMER`, auto-set session cookie).
- [ ] **Step 2:** Implementasi `loginAction` yang mendukung login `CUSTOMER`, `ADMIN`, dan `GATE` dengan redirect target sesuai role.
- [ ] **Step 3:** Implementasi `updateProfileAction` dan `changePasswordAction` untuk halaman `/dashboard`.
- [ ] **Step 4:** Perbarui `createTransaction` di `src/actions/transactionActions.ts` agar otomatis menyematkan `userId` jika user sedang login.

### Task 3: Design System Neomorphism, Lenis Scroll & Motion Primitives
- **PIC:** Ivandhika Satria
- **Reviewer:** Aufa Wafi
- **Files:**
  - Modify: `package.json` (install `framer-motion`, `lenis`)
  - Modify: `src/app/globals.css`
  - Create: `src/components/motion/LenisProvider.tsx`
  - Create: `src/components/motion/MotionPrimitives.tsx`
  - Create: `src/components/motion/Interactive3DCard.tsx`
  - Modify: `src/components/LayoutWrapper.tsx`
  - Modify: `src/app/layout.tsx`

- [ ] **Step 1:** Install `framer-motion` dan `lenis` (`npm install framer-motion lenis`).
- [ ] **Step 2:** Definisikan CSS tokens Neomorphism (`.neu-surface`, `.neu-card`, `.neu-inset`, `.neu-button`, `.neu-pill`) di `src/app/globals.css` dengan kontras teks WCAG AA.
- [ ] **Step 3:** Buat `LenisProvider.tsx` yang menghormati `prefers-reduced-motion` dan otomatis nonaktif di rute `/admin/*` serta mode print.
- [ ] **Step 4:** Buat `MotionPrimitives.tsx` (`FadeIn`, `StaggerContainer`, `ParallaxLayer`) dan `Interactive3DCard.tsx` (CSS 3D perspective tilt + capability check untuk device entry-level/mobile).
- [ ] **Step 5:** Integrasikan `LenisProvider` dan `<MotionConfig reducedMotion="user">` ke `LayoutWrapper.tsx` / `layout.tsx`.

---

# FASE 2: Halaman Autentikasi, User Dashboard & Perbaikan Alur Checkout

### Task 4: Halaman Login & Register
- **PIC:** Wahyu Hidayat
- **Reviewer:** Aufa Wafi
- **Files:**
  - Create: `src/app/login/page.tsx`
  - Create: `src/app/register/page.tsx`
  - Create: `src/components/auth/AuthFormShell.tsx`

- [ ] **Step 1:** Buat layout autentikasi bergaya Neomorphism dengan elemen 3D dekoratif ringan (`AuthFormShell.tsx`).
- [ ] **Step 2:** Implementasi `/login` dengan validasi client + server error handling, toggle password, dan link ke `/register`.
- [ ] **Step 3:** Implementasi `/register` (Nama, Email, WhatsApp, Password, Konfirmasi Password) dengan feedback inline dan redirect ke `/dashboard`.

### Task 5: User Dashboard (`/dashboard`)
- **PIC:** Wahyu Hidayat
- **Reviewer:** Aufa Wafi
- **Files:**
  - Create: `src/app/dashboard/page.tsx`
  - Create: `src/components/dashboard/UserDashboardClient.tsx`
  - Create: `src/components/dashboard/TicketOrderCard.tsx`
  - Create: `src/components/dashboard/ProfileSettingsForm.tsx`

- [ ] **Step 1:** Buat Server Component `/dashboard/page.tsx` yang mengambil data user aktif dan daftar transaksi miliknya (berdasarkan `userId` atau `customerEmail` terverifikasi).
- [ ] **Step 2:** Bangun KPI summary cards (Tiket Aktif, Menunggu Bayar, Total Transaksi) dengan desain Neomorphic.
- [ ] **Step 3:** Bangun daftar transaksi interaktif dengan filter status, tombol aksi kontekstual ("Lanjutkan Pembayaran" -> `/payment/[id]`, "Lihat E-Tiket" -> `/e-tiket/[id]`).
- [ ] **Step 4:** Bangun form pengaturan profil & ganti password di tab Profil.

### Task 6: Perbaikan Alur Checkout, Payment & E-Tiket
- **PIC:** Aufa Wafi
- **Reviewer:** Ivandhika Satria
- **Files:**
  - Modify: `src/app/checkout/[id]/page.tsx`
  - Modify: `src/components/CheckoutClient.tsx`
  - Modify: `src/components/ETicketCard.tsx`
  - Modify: `src/app/payment/[id]/page.tsx`

- [ ] **Step 1:** Prefill data pemesan di `/checkout/[id]` dari sesi user yang login (user tamu sudah diarahkan ke `/login?from=/checkout/[id]` oleh `src/proxy.ts` dan tombol modal event).
- [ ] **Step 2:** Upgrade visual `ETicketCard.tsx` dengan `Interactive3DCard` (tetap bersih dan datar saat `@media print` untuk cetak fisik).
- [ ] **Step 3:** Tambahkan tombol navigasi kembali ke `/dashboard` pada halaman `/payment/[id]` dan `/e-tiket/[id]` untuk user yang login.

---

# FASE 3: Perombakan UI Utama & Kelengkapan Halaman Statis

### Task 7: Perombakan Navbar, Footer & Beranda (`/`)
- **PIC:** Ivandhika Satria
- **Reviewer:** Wahyu Hidayat
- **Files:**
  - Modify: `src/components/Navbar.tsx`
  - Modify: `src/components/Footer.tsx`
  - Modify: `src/components/PageHero.tsx`
  - Modify: `src/components/WorkflowSection.tsx`
  - Modify: `src/app/page.tsx`

- [ ] **Step 1:** Perbarui `Navbar.tsx` dengan efek **timbul saat di-scroll** (transisi ke *floating Neomorphic bar* solid dengan bayangan `.neu-out`), status login user / tombol Login & Register, serta tautan ke halaman statis baru.
- [ ] **Step 2:** Perbarui `Footer.tsx` dengan struktur sitemap lengkap (Jelajahi, Informasi, Bantuan & Legal, Kontak).
- [ ] **Step 3:** Rombak Beranda (`/`): Hero section dengan `ParallaxLayer` & `Interactive3DCard` showcase pertunjukan, `WorkflowSection` bergaya Neomorphism, dan `TestimonialSlider` yang lebih hidup.

### Task 8: Perombakan Halaman Jadwal Pertunjukan (`/tiket`)
- **PIC:** Ivandhika Satria
- **Reviewer:** Aufa Wafi
- **Files:**
  - Modify: `src/app/tiket/page.tsx`
  - Modify: `src/components/EventsGrid.tsx`
  - Modify: `src/components/EventDetailModal.tsx`

- [ ] **Step 1:** Terapkan `Interactive3DCard`, Neomorphic card surface, dan `StaggerContainer` pada `EventsGrid.tsx` dengan search & filter kategori/tanggal.
- [ ] **Step 2:** Perhalus animasi `EventDetailModal.tsx` dengan Framer Motion dan pastikan performa tetap ringan di mobile.

### Task 9: Kelengkapan & Pembaruan Halaman Statis
- **PIC:** Wahyu Hidayat
- **Reviewer:** Ivandhika Satria
- **Files:**
  - Create: `src/app/tentang-kami/page.tsx`
  - Create: `src/app/kebijakan-privasi/page.tsx`
  - Create: `src/app/kontak/page.tsx`
  - Modify: `src/app/cara-pesan-tiket/page.tsx`
  - Modify: `src/app/pusat-bantuan/page.tsx`
  - Modify: `src/app/syarat-ketentuan/page.tsx`
  - Modify: `src/app/tulis-ulasan/page.tsx`

- [ ] **Step 1:** Buat `/tentang-kami` (Profil LTC Indonesia, visi-misi, highlight produksi, info venue).
- [ ] **Step 2:** Buat `/kebijakan-privasi` (Perlindungan data pengguna, cookie sesi, transaksi).
- [ ] **Step 3:** Buat `/kontak` (Alamat venue, jam operasional, kanal WhatsApp/Email resmi).
- [ ] **Step 4:** Perbarui `/cara-pesan-tiket`, `/pusat-bantuan` (FAQ interaktif + pencarian), `/syarat-ketentuan`, dan `/tulis-ulasan` agar seragam dengan desain Neomorphism + Motion baru.

---

# FASE 4: Optimasi Performa Entry-Level & Verifikasi Akhir

### Task 10: Audit Performa, Aksesibilitas & Production Build
- **PIC:** Wahyu Hidayat & Ivandhika Satria
- **Reviewer:** Aufa Wafi

- [ ] **Step 1:** Uji seluruh alur End-to-End: Register -> Login -> Dashboard -> Checkout -> Upload Bukti Bayar -> Admin Verify -> E-Tiket 3D & Print.
- [ ] **Step 2:** Uji simulasi device entry-level (CPU 4x slowdown di DevTools, `prefers-reduced-motion`, viewport 360px mobile).
- [ ] **Step 3:** Jalankan `npm run lint` dan `npm run build` hingga zero error & zero warning kritis.
