# Sistem KRS

Sistem KRS (Kartu Rencana Studi) sederhana berbasis **ReactJS**, **ExpressJS**, **MySQL**, dan **Redis** untuk memenuhi tugas mata kuliah Topik Khusus Sistem Informasi.

Aplikasi memungkinkan mahasiswa melakukan pemilihan mata kuliah pada periode KRS aktif, dengan dukungan otentikasi, manajemen jadwal, dan caching untuk performa.

## Teknologi

- **Frontend:** ReactJS (Vite + Tailwind CSS)
- **Backend:** Node.js + ExpressJS
- **Database:** MySQL
- **Cache:** Redis

## Struktur Folder

```
sistem-krs/
├── backend/     # API server (Node.js + Express + MySQL + Redis)
└── frontend/    # Aplikasi web (ReactJS + Vite + Tailwind)
```

- **[backend/](backend/)** — REST API, autentikasi, koneksi ke MySQL dan Redis. Schema dan seed data ada di `backend/src/database/`. Lihat [backend/README.md](backend/README.md) untuk dokumentasi lengkap (endpoint, model data, konfigurasi).
- **[frontend/](frontend/)** — UI mahasiswa & admin, terhubung ke API backend. Lihat [frontend/README.md](frontend/README.md) untuk dokumentasi lengkap (halaman, routing, build).

## Cara Menjalankan (Ringkasan)

> Detail lengkap (variabel env, perintah migrasi, port, dsb.) ada di README masing-masing folder.

### 1. Persiapan

- Pastikan **Node.js**, **MySQL**, dan **Redis** sudah terinstall dan berjalan.
- Buat database MySQL, lalu jalankan `backend/src/database/schema.sql` dan `backend/src/database/seed.sql`.

### 2. Backend

```bash
cd backend
cp .env.example .env        # isi nilai sesuai environment lokal
npm install
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env        # isi URL API backend
npm install
npm run dev
```

Akses aplikasi melalui URL yang ditampilkan oleh Vite (biasanya `http://localhost:5173`).

## Catatan Keamanan

- File `.env`, `.env.local`, dan `.env.production` **TIDAK boleh** di-commit / di-publish ke repository.
- Gunakan `backend/.env.example` dan `frontend/.env.example` sebagai template — salin menjadi `.env` lokal dan isi sendiri.
- Jangan menyimpan token, password, JWT secret, atau credential lain di dalam source code.
