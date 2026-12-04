# Product Requirement Document (PRD) & Technical Design Spec
# Project: E-Ticketing LTC Indonesia — Revamp v2.0

- **Status:** Draft / Menunggu Persetujuan User
- **Tanggal:** 2026-12-04
- **Tim Pengembang:**
  * **Aufa Wafi** — *Lead Architecture, Auth, Database & System Flow*
  * **Ivandhika Satria** — *UI/UX Design System, 3D, Neomorphism, Motion & Performance*
  * **Wahyu Hidayat** — *User Dashboard, Auth Pages, Static Pages & QA Verification*
- **Tech Stack Eksisting:** Next.js `16.2.6` (App Router + `src/proxy.ts`), React `19.2.4`, Tailwind CSS `v4`, Drizzle ORM (`@libsql/client`), `bcryptjs`, `lucide-react`, `recharts`, `swiper`, `qrcode.react`
- **Pustaka Tambahan Terencana:** `framer-motion`, `lenis` (plus CSS 3D hardware-accelerated; tanpa WebGL berat di bundle utama agar tetap ringan di device entry-level)

---

## 1. Objective & Vision

### 1.1 Objective
Merombak total tampilan antarmuka dan memperbaiki alur sistem aplikasi **E-Ticketing LTC Indonesia** dari sistem *guest-only checkout* menjadi platform tiketing pertunjukan teater yang memiliki **autentikasi pengguna lengkap** (Login, Register, User Dashboard), **halaman statis informatif yang utuh**, serta **pengalaman visual modern** (3D interaktif, Neomorphism, Lenis smooth scroll, Framer Motion, dan Parallax) yang tetap ringan dan mulus (60fps) di perangkat entry-level.

### 1.2 Core Pillars
1. **System Flow Integrity:** Memperbaiki alur pemesanan tiket agar mendukung akun pengguna terdaftar (`CUSTOMER`) maupun tamu, lengkap dengan pelacakan status transaksi real-time di `/dashboard`, auto-fill data pemesan saat checkout, serta isolasi RBAC yang ketat di `src/proxy.ts` (`ADMIN`, `GATE`, `CUSTOMER`).
2. **Tactile Neomorphism + Theatrical Identity (Anti-AI-Slop):** Menggabungkan identitas panggung teater LTC Indonesia (Warm Stage Orange `#F97316` & Deep Charcoal `#18181B`) dengan permukaan *Neomorphism* taktil yang lembut, kontras teks WCAG AA, dan tipografi editorial yang tegas—jauh dari template generik.
3. **Motion & 3D Entry-Level Friendly:** Menggunakan CSS 3D perspective (`transform-style: preserve-3d`), Framer Motion (`transform` & `opacity` only), Lenis scroll, dan Parallax ringan berbasis `useScroll`/`useTransform` dengan deteksi `prefers-reduced-motion` dan *hardware capability fallback* sehingga tidak lag di HP/laptop spesifikasi rendah.
4. **Complete Static & Trust Pages:** Menyediakan informasi transparan dan lengkap bagi penonton sebelum membeli tiket (Tentang Kami, Cara Pesan Tiket, Pusat Bantuan/FAQ, Syarat & Ketentuan, Kebijakan Privasi, dan Kontak).

---

## 2. Perbaikan Alur Sistem & Autentikasi

### 2.1 Kondisi Saat Ini (As-Is) vs Target (To-Be)

| Aspek | Kondisi Saat Ini (`As-Is`) | Target Revamp (`To-Be`) |
| :--- | :--- | :--- |
| **Autentikasi** | Hanya `/admin/login` untuk `ADMIN` & `GATE` via cookie `ltc_admin_session`. Customer tidak bisa login/register. | Tersedia `/login` dan `/register` untuk `CUSTOMER`. Session cookie terstandarisasi dengan RBAC di `src/proxy.ts`. |
| **Relasi Transaksi** | Tabel `transactions` hanya menyimpan `customerName`, `customerEmail`, `customerWhatsapp` tanpa `userId`. | Tabel `transactions` memiliki kolom `userId` (nullable FK ke `users.id`) sehingga transaksi user muncul otomatis di `/dashboard`. |
| **Profil User** | Tabel `users` hanya punya `id`, `name`, `email`, `role`, `password`, `createdAt`. | Tambah kolom `phone` (nullable) pada `users` untuk auto-fill WhatsApp saat checkout & edit profil di dashboard. |
| **User Dashboard** | Belum ada. User harus simpan link `/payment/[id]` atau `/e-tiket/[id]` secara manual. | Halaman `/dashboard` terproteksi dengan ringkasan tiket aktif, riwayat transaksi, status pembayaran, akses cepat e-tiket/upload bukti bayar, dan pengaturan profil. |
| **Alur Checkout** | Input manual setiap kali pesan (guest-only). | **Wajib Login/Register:** Guest hanya bisa menjelajah jadwal & halaman statis. Pemesanan tiket (`/checkout/[id]`) wajib login; form otomatis terisi dari profil user. |

### 2.2 Arsitektur RBAC & Routing (`src/proxy.ts`)
- **`CUSTOMER`**: Dapat mengakses `/dashboard`, `/checkout/[id]`, `/payment/[id]`, `/e-tiket/[id]`. Tidak bisa mengakses `/admin/*` (redirect ke `/dashboard`).
- **`ADMIN`**: Akses penuh ke `/admin/*` dan `/api/admin/*`.
- **`GATE`**: Hanya dapat mengakses `/admin/scanner` dan `/api/auth/logout` (sesuai aturan eksisting).
- **Guest (Belum Login)**: Hanya dapat menjelajah `/`, `/tiket`, dan halaman statis (`/tentang-kami`, `/cara-pesan-tiket`, `/pusat-bantuan`, `/syarat-ketentuan`, `/kebijakan-privasi`, `/kontak`, `/tulis-ulasan`). Jika mencoba memesan tiket (`/checkout/[id]`, `/payment/[id]`, `/e-tiket/[id]`, atau `/dashboard`), otomatis diarahkan ke `/login?from=...`.

---

## 3. Design System & Motion Architecture

### 3.1 Palet Warna Solid (No Gradient) & Neomorphism Tokens
- **Strict Solid Color Rule (Anti-AI-Slop):** Dilarang menggunakan `linear-gradient`, `radial-gradient`, maupun utility `bg-gradient-to-*`. Seluruh latar belakang, tombol, badge, kartu, dan hero menggunakan **warna solid** dengan kedalaman visual dari bayangan Neomorphism dan kontras tipografi.
- **Canvas Light Mode:** Soft Alabaster `#EEF0F4` (ideal untuk bayangan Neomorphism *highlight* putih & *shadow* abu-abu sejuk tanpa terlihat kotor).
- **Surface Card:** `#EEF0F4` (ekstrusi lembut) dan `#F8F9FB` (elevated surface).
- **Primary Accent:** Stage Orange `#F97316` (hover `#EA580C`) solid.
- **Ink / Text Primary:** Deep Charcoal `#18181B` (rasio kontras > 12:1 pada canvas terang).
- **Muted Text:** `#52525B` (Zinc 600).
- **Kombinasi Tipografi Tema Teater (`next/font/google`):**
  * **Display / Judul Pertunjukan:** `Playfair Display` (editorial serif dramatis & artistik khas panggung teater).
  * **UI & Body Text:** `Plus Jakarta Sans` (bersih, modern, dan optimal dibaca di layar mobile/entry-level).
  * **Monospace Accent:** `JetBrains Mono` (khusus kode E-Tiket, ID transaksi, harga, dan countdown timer).
- **Navbar Modern (Floating on Scroll):** Saat di posisi paling atas, navbar menyatu datar dengan canvas; saat di-scroll, navbar bertransisi mulus menjadi *floating bar* yang timbul (elevated Neomorphic `.neu-out`, warna solid `#EEF0F4`, sudut membulat).
- **Referensi Gaya Visual:** Mengadopsi kerapian warna solid, kontras tegas, dan modernitas layout seperti pada `https://lapor-aman-gelora.vercel.app/`.
- **Neomorphic Shadows (`globals.css`):**
  * Extruded (`neu-out`): `8px 8px 16px rgba(163, 177, 198, 0.45), -8px -8px 16px rgba(255, 255, 255, 0.85)`
  * Inset / Input (`neu-in`): `inset 4px 4px 8px rgba(163, 177, 198, 0.4), inset -4px -4px 8px rgba(255, 255, 255, 0.85)`
  * Subtle Pill (`neu-sm`): `4px 4px 10px rgba(163, 177, 198, 0.35), -4px -4px 10px rgba(255, 255, 255, 0.8)`

### 3.2 Integrasi 3D, Lenis, Framer Motion & Parallax (Entry-Level Safe)
1. **Lenis Smooth Scroll (`LenisProvider`):**
   - Diaktifkan pada layout publik & user dashboard; dinonaktifkan otomatis saat `prefers-reduced-motion: reduce` aktif, saat modal terbuka, atau pada mode cetak (`@media print` untuk e-tiket).
2. **Framer Motion (`MotionConfig`):**
   - Dibungkus dengan `<MotionConfig reducedMotion="user">`.
   - Animasi hanya memanipulasi properti compositor GPU (`transform`, `opacity`)—dilarang menganimasikan `width`, `height`, `top`, `left`, atau `box-shadow` secara terus-menerus agar tidak memicu *repaint* berat.
3. **Elemen 3D Ringan (`Interactive3DCard` & `Hero3DStage`):**
   - Menggunakan CSS 3D (`perspective(1000px)`, `rotateX`, `rotateY`, `translateZ`) dengan `will-change: transform` hanya saat hover/interaksi aktif.
   - Pada perangkat touch/mobile atau entry-level (`navigator.hardwareConcurrency <= 4` atau `matchMedia('(pointer: coarse)')`), efek tilt pointer otomatis disederhanakan ke animasi tap/elevasi ringan.
   - Diterapkan pada: Kartu Hero Stage di Beranda, Kartu Pertunjukan di `/tiket`, dan Kartu E-Tiket interaktif di `/e-tiket/[id]` & `/dashboard`.
4. **Parallax Effect:**
   - Menggunakan `useScroll` + `useTransform` dari `framer-motion` pada layer dekoratif Hero & section divider dengan jarak pergeseran terukur (`[-30px, 30px]`) agar halus tanpa *layout shift*.

---

## 4. Peta Halaman & Fitur Lengkap

### 4.1 Halaman Autentikasi & User Dashboard (Baru)
- `/login` — Form login dengan validasi, toggle show/hide password, opsi masuk sebagai Customer/Staff, link ke `/register`.
- `/register` — Pendaftaran akun Customer (Nama Lengkap, Email, No. WhatsApp, Password, Konfirmasi Password) dengan validasi & auto-login setelah sukses.
- `/dashboard` — Portal User:
  * Ringkasan KPI pribadi (Tiket Aktif, Menunggu Pembayaran, Total Pesanan).
  * Tab **Tiket & Pesanan Saya**: Daftar transaksi user dengan status badge, tombol langsung ke `/payment/[id]` (jika `pending_payment`) atau `/e-tiket/[id]` (jika `verified`).
  * Tab **Profil & Keamanan**: Update nama, nomor WhatsApp, dan ganti password.

### 4.2 Halaman Statis & Informasi (Diperluas & Dilengkapi)
- `/` — Beranda: Hero 3D & Parallax, Alur Pemesanan Interaktif, Highlight Pertunjukan Mendatang, Testimoni Slider.
- `/tiket` — Jadwal Pertunjukan: Grid kartu 3D Neomorphic, filter/pencarian pertunjukan, modal detail & pemilihan kategori tiket.
- `/tentang-kami` *(Baru)* — Profil LTC Indonesia, visi & misi seni teater, rekam jejak produksi, dan informasi venue.
- `/cara-pesan-tiket` *(Diperbarui)* — Panduan langkah demi langkah visual + tips verifikasi pembayaran & check-in QR.
- `/pusat-bantuan` *(Diperbarui)* — FAQ interaktif (accordion + filter kategori: Pemesanan, Pembayaran, E-Tiket & Check-in, Akun).
- `/syarat-ketentuan` *(Diperbarui)* — Ketentuan pembelian tiket, kebijakan pembatalan/refund, dan tata tertib pertunjukan.
- `/kebijakan-privasi` *(Baru)* — Kebijakan pengelolaan data pribadi pelanggan, penggunaan cookie sesi, dan keamanan transaksi.
- `/kontak` *(Baru)* — Informasi kontak resmi, jam layanan, peta/alamat gedung pertunjukan, dan tautan WhatsApp/Email.
- `/tulis-ulasan` — Form pengiriman testimoni penonton dengan tampilan Neomorphic baru.

---

## 5. Struktur Direktori Target (`src/`)

```text
src/
├── proxy.ts                         # Proteksi /admin/*, /api/admin/*, /dashboard/*, /api/user/*
├── actions/
│   ├── authActions.ts               # Login, Register, Logout, Update Profile/Password
│   ├── transactionActions.ts        # Checkout (linked userId), Cancel, Upload proof
│   └── ... (existing actions)
├── app/
│   ├── globals.css                  # Tailwind v4 + Neomorphism & Motion tokens
│   ├── layout.tsx                   # Root layout + Font + Lenis & MotionConfig providers
│   ├── page.tsx                     # Beranda (3D Hero, Parallax, Workflow, Testimonials)
│   ├── login/page.tsx               # Halaman Login User
│   ├── register/page.tsx            # Halaman Register User
│   ├── dashboard/page.tsx           # User Dashboard (Tiket, Riwayat, Profil)
│   ├── tentang-kami/page.tsx        # Halaman Statis Tentang Kami
│   ├── kebijakan-privasi/page.tsx   # Halaman Statis Kebijakan Privasi
│   ├── kontak/page.tsx              # Halaman Statis Kontak & Venue
│   └── ... (existing routes)
├── components/
│   ├── motion/
│   │   ├── LenisProvider.tsx        # Smooth scroll provider (reduced-motion & print safe)
│   │   ├── MotionPrimitives.tsx     # FadeIn, StaggerGrid, ParallaxLayer
│   │   └── Interactive3DCard.tsx    # CSS 3D perspective tilt card + entry-level fallback
│   ├── dashboard/                   # Komponen khusus User Dashboard
│   └── ... (existing components)
├── db/
│   ├── schema.ts                    # + phone di users, + userId di transactions
│   └── index.ts
└── lib/
    ├── auth.ts                      # Session helper (signToken, verifyToken, getCurrentUser)
    └── ...
```
