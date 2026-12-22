# 1 Digintara — Website Katalog Design & Percetakan

Website katalog showcase profesional untuk bisnis jasa desain grafis dan percetakan. Dilengkapi dengan **Panel Admin CRUD**, sistem **2 Tema (Dark & Light Mode)** dengan tema utama default **Dark Mode**, optimasi **Mobile-First untuk publik** (khusus tampilan HP / Smartphone dengan bottom navigation bar), dan tata letak dasbor luas untuk **Laptop & Tablet**.

---

## 🚀 Fitur Unggulan

1. **Panel Admin Interaktif (`/admin`)**:
   - **Create**: Tambah produk baru dengan upload file gambar langsung ke `server/uploads` atau input URL gambar.
   - **Read**: Tabel data responsif untuk Laptop & Tablet, search live, filter kategori, dan statistik ringkas.
   - **Update**: Edit nama, kategori, harga, deskripsi, spesifikasi cetak dinamis, dan toggle status Unggulan (Featured).
   - **Delete**: Hapus produk dengan modal konfirmasi aman.
   - **Autentikasi**: Proteksi password admin (`admin123` atau secret token `.env`).
2. **Dual Theme (Light & Dark Mode)**:
   - **Default awal saat pertama dibuka adalah DARK MODE** (tanpa flickering saat reload).
   - Switcher tombol tema di Navbar Publik dan Header Admin.
   - Pilihan tema tersimpan otomatis di `localStorage`.
3. **Optimasi Tampilan Publik (Mobile-First HP)**:
   - **Bottom Navigation Bar** sticky di smartphone untuk navigasi cepat jempol (Home, Katalog, Tentang, Kontak, WA).
   - **Sticky Action Bar WhatsApp** di halaman detail produk pada layar HP.
   - Grid produk 2 kolom portrait rasio 3:4 yang proporsional di HP.
   - Filter chips kategori scrollable horizontal yang mudah disentuh.
4. **Optimasi Tampilan Admin (Laptop & Tablet)**:
   - Dashboard lapang dengan summary stats, data table horizontal scroll, modal 2-kolom yang leluasa untuk input spesifikasi teknis dan upload gambar portrait 3:4.

---

## 🚀 Cara Instalasi & Menjalankan

### Prasyarat
- Node.js v18+ terinstall
- npm v9+

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Setup Environment Variables

Salin `.env.example` ke `server/.env` dan `client/.env` jika belum ada:

```bash
cp .env.example server/.env
```

Isi `server/.env`:
```env
PORT=5000
NODE_ENV=development
ADMIN_TOKEN=digintara-admin-secret-2024
ADMIN_PASSWORD=admin123
WHATSAPP_NUMBER=6281234567890
BUSINESS_NAME=1 Digintara Design & Percetakan
BUSINESS_INSTAGRAM=@1digintara
CORS_ORIGIN=http://localhost:5173
```

Isi `client/.env`:
```env
VITE_API_URL=http://localhost:5000
VITE_WA_NUMBER=6281234567890
```

### 3. Jalankan Development Server

```bash
npm run dev
```

Ini akan menjalankan dua server sekaligus:
- **Backend API**: `http://localhost:5000`
- **Frontend Web**: `http://localhost:5173`

---

## 📱 URL Halaman Website

| Halaman | URL | Perangkat Utama | Keterangan |
|---------|-----|-----------------|------------|
| **Home (Beranda)** | `/` | Smartphone (Mobile) | Hero, kategori layanan, produk featured, keunggulan, CTA WA |
| **Katalog Produk** | `/katalog` | Smartphone (Mobile) | Grid produk 3:4, search bar, chips kategori, lightbox zoom |
| **Detail Produk** | `/katalog/:id` | Smartphone (Mobile) | Gambar 3:4, deskripsi, spesifikasi cetak, sticky WA order |
| **Tentang Kami** | `/tentang` | Smartphone (Mobile) | Profil bisnis, visi misi, milestone studio |
| **Kontak** | `/kontak` | Smartphone (Mobile) | Link direct WA & IG, jam kerja, FAQ pemesanan |
| **Panel Admin** | `/admin` | Laptop & Tablet | Dashboard CRUD produk, upload gambar, toggle featured |

### Kredensial Login Admin:
- **URL Admin**: `http://localhost:5173/admin`
- **Password Default**: `admin123` (atau sesuai `ADMIN_TOKEN` / `ADMIN_PASSWORD` di `.env`)

---

## 🔌 REST API Endpoints

| Method | Endpoint | Deskripsi | Auth? |
|--------|----------|-----------|-------|
| POST | `/api/auth/login` | Login admin (verifikasi password/token) | ❌ |
| GET | `/api/auth/verify` | Cek validitas sesi admin | ✅ |
| GET | `/api/products` | Ambil katalog produk (query filter, search, featured) | ❌ |
| GET | `/api/products/:id` | Detail satu produk berdasarkan ID | ❌ |
| GET | `/api/categories` | Ambil daftar kategori produk | ❌ |
| POST | `/api/products` | Tambah produk baru | ✅ |
| PUT | `/api/products/:id` | Update produk katalog | ✅ |
| DELETE | `/api/products/:id` | Hapus produk dari katalog | ✅ |
| POST | `/api/upload` | Upload gambar produk ke folder uploads (Max 5MB) | ✅ |

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS v3 (Dark mode class), React Router v6, Axios, Lucide React
- **Backend:** Node.js, Express.js, Multer (Image upload), CORS, Dotenv
- **Penyimpanan Data:** Database JSON file (`server/data/products.json`)
- **Penyimpanan Media:** Static file uploads (`server/uploads/`)
