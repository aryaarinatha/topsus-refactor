# Backend Sistem KRS

Backend Sistem KRS adalah REST API berbasis **ExpressJS** untuk aplikasi
Sistem KRS sederhana. Service ini mengelola tiga entitas utama: **dosen**,
**mahasiswa**, dan **user**, serta menyediakan autentikasi berbasis JWT,
otorisasi berbasis role, dan caching menggunakan Redis untuk endpoint
GET yang relevan.

Project ini bersifat ringan dan disengaja untuk **tidak meluas menjadi
sistem akademik besar**. Ruang lingkup terbatas pada manajemen data
dosen, mahasiswa, dan user, login, role-based access, serta relasi
satu dosen ke banyak mahasiswa.

---

## 1. Deskripsi Singkat

Backend ini bertanggung jawab untuk:

- Menyediakan REST API untuk frontend ReactJS pada `frontend/`.
- Mengelola data dosen, mahasiswa, dan user di MySQL.
- Menerapkan autentikasi (login) menggunakan **JWT** dan hashing
  password dengan **bcrypt**.
- Menerapkan otorisasi (role-based access control) untuk tiga role:
  `tata_usaha`, `dosen`, dan `mahasiswa`.
- Melakukan caching data baca menggunakan **Redis** dan menjaga
  konsistensi cache saat data berubah.

API ini dirancang siap dideploy ke Railway (untuk server, MySQL, dan
Redis), tetapi seluruh nilai sensitif tetap dibaca dari environment
variable.

---

## 2. Tech Stack

| Teknologi      | Versi minimum | Fungsi dalam project                                                  |
| -------------- | ------------- | --------------------------------------------------------------------- |
| Node.js        | 18.x          | Runtime JavaScript untuk menjalankan ExpressJS                        |
| ExpressJS      | 4.19          | Web framework untuk membangun REST API                                |
| MySQL          | 8.x           | Database relasional, menyimpan tabel dosen, mahasiswa, dan user       |
| mysql2/promise | 3.11          | Driver MySQL dengan dukungan Promise dan connection pooling           |
| Redis          | 7.x           | In-memory store untuk caching endpoint GET                            |
| redis (client) | 4.7           | Client Redis resmi untuk Node.js                                      |
| jsonwebtoken   | 9.0           | Membuat dan memverifikasi JWT untuk autentikasi                       |
| bcryptjs       | 2.4           | Hashing password sebelum disimpan ke database                         |
| Joi            | 17.13         | Validasi input request (body / params)                                |
| dotenv         | 16.4          | Memuat konfigurasi sensitif dari file `.env`                          |
| cors           | 2.8           | Mengatur akses lintas-origin dari frontend                            |
| morgan         | 1.10          | Logger HTTP request untuk keperluan pengembangan                      |
| nodemon (dev)  | 3.1           | Restart otomatis selama pengembangan                                  |

---

## 3. Fitur Backend

- Login menggunakan **JWT** (`POST /api/auth/login`).
- Endpoint **/api/auth/me** untuk mendapatkan profil user yang sedang
  login (beserta data dosen/mahasiswa yang terkait jika relevan).
- **Password hashing** dengan bcrypt (cost 10).
- **Middleware authentication** memvalidasi JWT pada header
  `Authorization: Bearer <token>`.
- **Middleware role authorization** memastikan endpoint write hanya
  bisa diakses oleh role `tata_usaha`, sedangkan endpoint read tetap
  difilter berdasarkan role di layer service.
- **CRUD dosen** (hanya `tata_usaha`).
- **CRUD mahasiswa** (hanya `tata_usaha`).
- **CRUD user** (hanya `tata_usaha`).
- **Read-only access** untuk role `dosen` dan `mahasiswa` sesuai
  batasan datanya.
- **Redis caching** untuk endpoint GET list & detail dengan TTL singkat.
  Cache otomatis di-invalidate ketika terjadi create/update/delete.
- **Validasi input** dengan Joi (tiap endpoint create/update memiliki
  schema sendiri).
- **Error handling** terpusat melalui middleware, mengembalikan format
  JSON yang konsisten.
- Response JSON konsisten dengan format `{ success, message, data }`
  atau `{ success, message, errors }`.

---

## 4. Struktur Folder Backend

```
backend/
  src/
    config/
      database.js         # connection pool MySQL
      env.js              # loader & validator environment variables
      redis.js            # client Redis
    controllers/
      auth.controller.js
      dosen.controller.js
      mahasiswa.controller.js
      user.controller.js
    database/
      schema.sql          # DDL untuk tabel dosen, mahasiswa, user
      seed.sql            # seed data minimal (2 dosen, 4 mahasiswa, 3 user)
    middlewares/
      auth.middleware.js  # verifikasi JWT
      role.middleware.js  # cek role yang diizinkan
      error.middleware.js # error handler + AppError + 404 handler
    repositories/
      dosen.repository.js
      mahasiswa.repository.js
      user.repository.js
    routes/
      auth.routes.js
      dosen.routes.js
      mahasiswa.routes.js
      user.routes.js
      index.js
    services/
      auth.service.js
      dosen.service.js
      mahasiswa.service.js
      user.service.js
      cache.service.js
    utils/
      jwt.js
      password.js
      response.js
    validations/
      auth.validation.js
      dosen.validation.js
      mahasiswa.validation.js
      user.validation.js
      index.js            # helper validate(schema)
    app.js                # konfigurasi Express
    server.js             # bootstrap koneksi & listen
  .env.example
  package.json
  README.md
```

Tanggung jawab setiap folder:

- **config** menyimpan konfigurasi koneksi (database, Redis) dan loader
  environment variable.
- **controllers** hanya menerima request dan mengirim response,
  mendelegasikan logic ke service.
- **services** berisi business logic, termasuk pengecekan role,
  pemanggilan repository, dan caching.
- **repositories** berisi query database langsung ke MySQL.
- **routes** mendefinisikan path API dan middleware yang dipakai.
- **middlewares** menangani auth, role, dan error handling.
- **validations** berisi schema Joi dan helper middleware validasi.
- **utils** berisi helper umum (response formatter, JWT helper,
  password helper).
- **database** berisi `schema.sql` dan `seed.sql`.

---

## 5. Struktur Database

Database menggunakan **MySQL** dan hanya memiliki **tiga tabel utama**:
`dosen`, `mahasiswa`, dan `user`. Field `id` digunakan sebagai primary
key internal database. **NIM** digunakan sebagai identitas akademik
mahasiswa (unique) dan **NIDN** sebagai identitas akademik dosen
(unique). **username** digunakan untuk login (unique).

### Tabel `dosen`

| Kolom        | Tipe          | Keterangan                         |
| ------------ | ------------- | ---------------------------------- |
| `id`         | INT (PK)      | Primary key, auto increment        |
| `nidn`       | VARCHAR (UQ)  | Nomor induk dosen nasional, unique |
| `nama`       | VARCHAR       | Nama lengkap dosen                 |
| `email`      | VARCHAR (UQ)  | Email dosen, unique                |
| `no_hp`      | VARCHAR       | Nomor HP, opsional                 |
| `created_at` | TIMESTAMP     |                                    |
| `updated_at` | TIMESTAMP     |                                    |

### Tabel `mahasiswa`

| Kolom        | Tipe         | Keterangan                                  |
| ------------ | ------------ | ------------------------------------------- |
| `id`         | INT (PK)     | Primary key, auto increment                 |
| `nim`        | VARCHAR (UQ) | NIM mahasiswa, unique                       |
| `nama`       | VARCHAR      | Nama lengkap                                |
| `email`      | VARCHAR (UQ) | Email mahasiswa, unique                     |
| `angkatan`   | SMALLINT     | Tahun angkatan                              |
| `prodi`      | VARCHAR      | Program studi                               |
| `dosen_id`   | INT (FK)     | Foreign key ke `dosen.id`, wajib            |
| `created_at` | TIMESTAMP    |                                             |
| `updated_at` | TIMESTAMP    |                                             |

### Tabel `user`

| Kolom          | Tipe                                            | Keterangan                              |
| -------------- | ----------------------------------------------- | --------------------------------------- |
| `id`           | INT (PK)                                        | Primary key, auto increment             |
| `username`     | VARCHAR (UQ)                                    | Username login                          |
| `password`     | VARCHAR                                         | Password hash (bcrypt)                  |
| `role`         | ENUM('tata_usaha', 'dosen', 'mahasiswa')        | Role user                               |
| `dosen_id`     | INT (FK, nullable)                              | Diisi jika role = `dosen`               |
| `mahasiswa_id` | INT (FK, nullable)                              | Diisi jika role = `mahasiswa`           |
| `created_at`   | TIMESTAMP                                       |                                         |
| `updated_at`   | TIMESTAMP                                       |                                         |

### Relasi

- **Dosen → Mahasiswa (one-to-many):** `mahasiswa.dosen_id` mengarah
  ke `dosen.id`.
- **User → Dosen (optional):** `user.dosen_id` digunakan untuk user
  dengan role `dosen`.
- **User → Mahasiswa (optional):** `user.mahasiswa_id` digunakan untuk
  user dengan role `mahasiswa`.
- Untuk role `tata_usaha`, kedua field foreign key di tabel `user`
  boleh `NULL`.

---

## 6. Role dan Hak Akses

| Role         | Login | Read                                                | Create | Update | Delete |
| ------------ | ----- | --------------------------------------------------- | ------ | ------ | ------ |
| `tata_usaha` | ✓     | Semua data (dosen, mahasiswa, user)                 | ✓      | ✓      | ✓      |
| `dosen`      | ✓     | Data dirinya sebagai dosen + mahasiswa di bawahnya  | -      | -      | -      |
| `mahasiswa`  | ✓     | Data dirinya sebagai mahasiswa + dosen pengampunya  | -      | -      | -      |

Authorization dilakukan di backend melalui dua lapis pertahanan:

1. **roleMiddleware**: memblokir akses ke endpoint write (POST/PUT/DELETE)
   untuk role selain `tata_usaha`.
2. **Filtering di service**: untuk endpoint read, service menerapkan
   filter sehingga `dosen` dan `mahasiswa` hanya melihat data yang
   memang menjadi hak aksesnya. Akses ke detail (GET `:id`) yang di
   luar haknya akan menghasilkan `403 Forbidden`.

> Frontend hanya **menyembunyikan** tombol/menu yang tidak relevan
> dengan role. Validasi sebenarnya tetap ada di backend.

---

## 7. Daftar Endpoint API

Semua endpoint berada di prefix `/api`. Response selalu berbentuk
JSON. Endpoint yang membutuhkan token harus mengirim header
`Authorization: Bearer <token>`.

### Auth

| Method | URL              | Fungsi                              | Role yang diizinkan                  | Token? |
| ------ | ---------------- | ----------------------------------- | ------------------------------------ | ------ |
| POST   | `/api/auth/login`| Login user, mengembalikan JWT       | Public                               | -      |
| GET    | `/api/auth/me`   | Profil user yang sedang login       | Semua role yang sudah login          | ✓      |

### Dosen

| Method | URL                  | Fungsi                                | Role yang diizinkan                | Token? |
| ------ | -------------------- | ------------------------------------- | ---------------------------------- | ------ |
| GET    | `/api/dosen`         | List dosen (difilter sesuai role)     | `tata_usaha`, `dosen`, `mahasiswa` | ✓      |
| GET    | `/api/dosen/:id`     | Detail dosen (difilter sesuai role)   | `tata_usaha`, `dosen`, `mahasiswa` | ✓      |
| POST   | `/api/dosen`         | Tambah dosen                          | `tata_usaha`                       | ✓      |
| PUT    | `/api/dosen/:id`     | Update dosen                          | `tata_usaha`                       | ✓      |
| DELETE | `/api/dosen/:id`     | Hapus dosen                           | `tata_usaha`                       | ✓      |

### Mahasiswa

| Method | URL                      | Fungsi                                       | Role yang diizinkan                | Token? |
| ------ | ------------------------ | -------------------------------------------- | ---------------------------------- | ------ |
| GET    | `/api/mahasiswa`         | List mahasiswa (difilter sesuai role)        | `tata_usaha`, `dosen`, `mahasiswa` | ✓      |
| GET    | `/api/mahasiswa/:id`     | Detail mahasiswa (difilter sesuai role)      | `tata_usaha`, `dosen`, `mahasiswa` | ✓      |
| POST   | `/api/mahasiswa`         | Tambah mahasiswa (wajib memilih `dosen_id`)  | `tata_usaha`                       | ✓      |
| PUT    | `/api/mahasiswa/:id`     | Update mahasiswa                             | `tata_usaha`                       | ✓      |
| DELETE | `/api/mahasiswa/:id`     | Hapus mahasiswa                              | `tata_usaha`                       | ✓      |

### User

| Method | URL                | Fungsi                | Role yang diizinkan | Token? |
| ------ | ------------------ | --------------------- | ------------------- | ------ |
| GET    | `/api/users`       | List semua user       | `tata_usaha`        | ✓      |
| GET    | `/api/users/:id`   | Detail user           | `tata_usaha`        | ✓      |
| POST   | `/api/users`       | Tambah user baru      | `tata_usaha`        | ✓      |
| PUT    | `/api/users/:id`   | Update user           | `tata_usaha`        | ✓      |
| DELETE | `/api/users/:id`   | Hapus user            | `tata_usaha`        | ✓      |

### Health check

- `GET /api/health` — pemeriksaan ringan apakah API hidup. Tidak
  membutuhkan token.

---

## 8. Format Response API

Semua response menggunakan format JSON yang konsisten.

Sukses:

```json
{
  "success": true,
  "message": "Pesan berhasil",
  "data": {}
}
```

Gagal:

```json
{
  "success": false,
  "message": "Pesan error",
  "errors": {
    "field": "Pesan error untuk field tersebut"
  }
}
```

`errors` bersifat opsional — untuk error sederhana cukup `message` saja.

---

## 9. Environment Variable Backend

File `.env.example` (lihat di repo) berisi seluruh variable yang
dibutuhkan oleh backend.

```env
PORT=5000
DB_HOST=
DB_PORT=3306
DB_USER=
DB_PASSWORD=
DB_NAME=
JWT_SECRET=
REDIS_URL=
CLIENT_URL=
```

| Variable      | Fungsi                                                                          |
| ------------- | ------------------------------------------------------------------------------- |
| `PORT`        | Port HTTP yang dipakai server backend (default 5000).                           |
| `DB_HOST`     | Host MySQL.                                                                     |
| `DB_PORT`     | Port MySQL (default 3306).                                                      |
| `DB_USER`     | Username MySQL.                                                                 |
| `DB_PASSWORD` | Password MySQL.                                                                 |
| `DB_NAME`     | Nama database (mis. `sistem_krs`).                                              |
| `JWT_SECRET`  | Secret yang digunakan untuk signing JWT. Harus panjang dan rahasia.             |
| `REDIS_URL`   | URL koneksi Redis (mis. `redis://localhost:6379` atau URL dari Railway).        |
| `CLIENT_URL`  | URL frontend yang diizinkan oleh CORS. Bisa berisi multi-origin, dipisah koma.  |

> **Jangan** memasukkan nilai sensitif ke `.env.example`. File `.env`
> tidak boleh di-commit ke repository.

---

## 10. Cara Install Backend

Pastikan **Node.js 18+**, **MySQL 8+**, dan **Redis 7+** sudah
terpasang di mesin lokal Anda.

```bash
# 1. Masuk ke folder backend
cd backend

# 2. Install dependency
npm install

# 3. Salin file .env.example menjadi .env
cp .env.example .env

# 4. Isi nilai-nilai di file .env (DB_HOST, DB_USER, ... )
#    minimal isi JWT_SECRET dan kredensial database lokal Anda

# 5. Buat database (lihat bagian 11), lalu jalankan schema & seed
```

---

## 11. Cara Menjalankan Database

1. Buat database kosong dengan nama sesuai `DB_NAME` di `.env`,
   contohnya `sistem_krs`:

   ```bash
   mysql -u root -p -e "CREATE DATABASE sistem_krs DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   ```

2. Jalankan `schema.sql` untuk membuat tabel:

   ```bash
   mysql -u root -p sistem_krs < src/database/schema.sql
   ```

3. Jalankan `seed.sql` untuk memasukkan data awal:

   ```bash
   mysql -u root -p sistem_krs < src/database/seed.sql
   ```

> Anda juga dapat menjalankan kedua file melalui GUI seperti
> **MySQL Workbench**, **DBeaver**, atau **TablePlus** — cukup
> open lalu execute.

---

## 12. Seed Data

Seed yang disertakan terdiri dari:

- **1 user `tata_usaha`** — `tu_admin`
- **2 data dosen** — Dr. Andi Pratama, Dr. Sari Wijaya
- **4 data mahasiswa** — Budi (Andi), Citra (Andi), Dewi (Sari), Eko (Sari)
- **1 user `dosen`** — `dosen_andi` (terhubung ke Dr. Andi Pratama)
- **1 user `mahasiswa`** — `mhs_budi` (terhubung ke mahasiswa Budi Santoso)

Password default untuk **semua user seed** adalah:

```
password123
```

Password disimpan di database dalam bentuk **bcrypt hash** (cost 10).
Hash yang sama dipakai untuk ketiga akun seed agar mudah diuji.

> Untuk lingkungan production, **wajib mengganti** password seed
> setelah deployment.

| Username     | Password      | Role         |
| ------------ | ------------- | ------------ |
| `tu_admin`   | `password123` | `tata_usaha` |
| `dosen_andi` | `password123` | `dosen`      |
| `mhs_budi`   | `password123` | `mahasiswa`  |

---

## 13. Cara Menjalankan Backend

Setelah `.env`, database, dan Redis siap:

```bash
# Mode development (auto-reload via nodemon)
npm run dev

# Mode production
npm start
```

Output yang diharapkan:

```
[database] Terhubung ke MySQL "sistem_krs" di 127.0.0.1:3306
[redis] Terhubung ke redis://127.0.0.1:6379
[server] Sistem KRS API berjalan di http://localhost:5000
```

Perbedaan kedua script:

- `npm run dev` menggunakan **nodemon** sehingga server otomatis
  restart ketika file `.js` di `src/` berubah. Cocok untuk pengembangan.
- `npm start` menjalankan `node src/server.js` langsung tanpa
  watcher. Cocok untuk production atau deployment.

---

## 14. Cara Menguji Backend

Anda dapat menggunakan **Postman**, **Thunder Client**, **Insomnia**,
atau bahkan `curl`/`fetch` dari browser. Berikut alur dasar:

1. **Login** — `POST http://localhost:5000/api/auth/login`

   ```json
   { "username": "tu_admin", "password": "password123" }
   ```

   Response berisi `data.token` (JWT).

2. **Copy token JWT** dari response.

3. Pada request berikutnya, **tambahkan header**:

   ```
   Authorization: Bearer <token>
   ```

   Di Postman: tab *Authorization* → tipe *Bearer Token*.

4. **GET /api/dosen** — daftar semua dosen (sebagai `tu_admin`).

5. **POST /api/dosen** — tambah dosen baru:

   ```json
   {
     "nidn": "0820018005",
     "nama": "Dr. Rini Kartika",
     "email": "rini.kartika@kampus.ac.id",
     "no_hp": "081234567010"
   }
   ```

6. **PUT /api/dosen/:id** — update dosen tertentu.

7. **DELETE /api/dosen/:id** — hapus dosen (tidak boleh ada
   mahasiswa yang sedang berada di bawah dosen tersebut).

8. **Login ulang sebagai `dosen_andi`** atau `mhs_budi`, kemudian
   coba akses endpoint POST/PUT/DELETE. Anda akan mendapat
   `403 Forbidden`. GET tetap berjalan, tetapi data difilter
   sesuai role.

---

## 15. Penjelasan Authentication

- User login dengan `username` dan `password` ke `POST /api/auth/login`.
- Backend memvalidasi password dengan **bcrypt** (`comparePassword`).
- Jika valid, backend mengembalikan JWT yang berisi `id`, `username`,
  `role`, `dosen_id`, `mahasiswa_id` user tersebut.
- Token digunakan untuk mengakses endpoint protected dengan header
  `Authorization: Bearer <token>`.
- `GET /api/auth/me` digunakan untuk mengambil ulang data user
  yang sedang login (berguna untuk hydrate frontend setelah refresh).

---

## 16. Penjelasan Authorization

- Setiap request protected akan dicegat oleh `auth.middleware`.
  Middleware ini memverifikasi JWT, kemudian menempelkan payload
  user pada `req.user`.
- `role.middleware` memeriksa apakah role pada `req.user` cocok
  dengan daftar role yang diizinkan untuk endpoint tersebut.
- Untuk endpoint **read**, controller meneruskan `req.user` ke
  service. Service menyaring data sehingga `dosen` hanya melihat
  data dirinya + mahasiswa di bawahnya, dan `mahasiswa` hanya
  melihat dirinya + dosen pengampunya.
- Untuk endpoint **write**, role middleware sudah menolak request
  dari role `dosen` dan `mahasiswa` sebelum mencapai controller.

---

## 17. Penjelasan Redis Caching

- Redis digunakan untuk men-cache hasil query GET dengan TTL singkat
  (default 5 menit, lihat `cache.service.js`).
- Kunci cache yang digunakan:
  - `dosen:list`, `dosen:detail:<id>`
  - `mahasiswa:list`, `mahasiswa:by_dosen:<dosenId>`, `mahasiswa:detail:<id>`
  - `user:list`, `user:detail:<id>`
- Saat create/update/delete, cache yang terkait di-invalidate via
  helper `invalidateDosen`, `invalidateMahasiswa`, `invalidateUser`.
- Cache **bukan per-role**, melainkan menyimpan data sumber.
  **Role filtering tetap dilakukan di service setelah data diambil
  dari cache**, sehingga data sensitif tidak bocor ke role yang
  tidak berhak.
- Jika Redis sedang tidak tersedia, service akan **fallback** ke
  query database secara langsung (lihat `cache.service.js`,
  `safeOp`). Aplikasi tetap berjalan, hanya tanpa percepatan cache.

---

## 18. Troubleshooting Backend

| Masalah                                              | Penyebab umum                                                       | Solusi                                                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `Environment variable X belum di-set`                | `.env` belum dibuat atau variable kosong                            | Salin `.env.example` ke `.env`, isi semua variable yang dibutuhkan                                                |
| `ER_BAD_DB_ERROR` / `Unknown database`               | Database belum dibuat                                               | Buat database sesuai `DB_NAME` (lihat bagian 11)                                                                  |
| `ECONNREFUSED` ke MySQL                              | MySQL belum jalan, host/port salah                                  | Pastikan MySQL aktif dan `DB_HOST`/`DB_PORT` benar                                                                |
| `Access denied for user`                             | `DB_USER`/`DB_PASSWORD` salah                                       | Periksa kredensial pada `.env`                                                                                    |
| `Tabel belum ada` saat login                         | `schema.sql`/`seed.sql` belum dijalankan                            | Jalankan ulang `schema.sql` lalu `seed.sql` (lihat bagian 11)                                                     |
| `redis Error: connect ECONNREFUSED`                  | Redis belum jalan, `REDIS_URL` salah                                | Jalankan Redis lokal atau perbaiki `REDIS_URL`. Backend tetap berjalan tanpa cache jika Redis offline.            |
| `Token tidak valid` / `Token sudah kedaluwarsa`      | JWT habis masa berlakunya atau `JWT_SECRET` berubah                 | Login ulang. Pastikan `JWT_SECRET` konsisten antara restart                                                       |
| `CORS: origin ... tidak diizinkan`                   | `CLIENT_URL` belum mencakup URL frontend yang sedang dipakai        | Tambahkan URL frontend pada `CLIENT_URL` (bisa multi origin, dipisah koma)                                        |
| `EADDRINUSE` saat start                              | Port `PORT` sudah dipakai aplikasi lain                             | Ganti `PORT` di `.env` atau hentikan proses yang memakai port tersebut                                            |
| Password login salah meskipun seed dijalankan        | Database belum di-reset, atau seed dijalankan ke DB yang berbeda    | Reset database, jalankan ulang `schema.sql` + `seed.sql`                                                          |

---

## 19. Deployment ke Railway

Backend ini dirancang untuk dideploy ke **Railway** bersama dengan
MySQL dan Redis yang juga di-host di Railway (atau layanan kompatibel).

Langkah ringkas:

1. **Buat project Railway baru** untuk Sistem KRS.
2. **Tambahkan plugin/database** *MySQL* dan *Redis* di project tersebut.
3. **Deploy backend**:
   - Connect repository ke Railway (GitHub) atau gunakan Railway CLI.
   - Pastikan working directory diset ke `backend/` (atau gunakan
     monorepo settings sesuai kebutuhan).
4. **Atur environment variable** di Railway → tab *Variables*:
   - `PORT` → Railway biasanya menyediakan `${{PORT}}` otomatis.
     Pastikan backend membaca `process.env.PORT` (sudah diatur).
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` →
     ambil dari panel MySQL Railway.
   - `JWT_SECRET` → isi dengan string acak yang panjang.
   - `REDIS_URL` → ambil dari panel Redis Railway.
   - `CLIENT_URL` → isi dengan URL frontend Netlify
     (mis. `https://sistem-krs.netlify.app`). Bisa multi-origin
     (dipisah koma) jika perlu.
5. **Jalankan `schema.sql` dan `seed.sql`** ke MySQL Railway.
   Bisa menggunakan koneksi remote dengan klien favorit Anda
   (DBeaver, TablePlus, MySQL Workbench), atau via Railway CLI.
6. **Pastikan script start tersedia** di `package.json`
   (sudah diatur sebagai `npm start` → `node src/server.js`).
7. **Verifikasi**: setelah deploy, akses URL backend Railway
   `https://<app>.up.railway.app/api/health` untuk memastikan
   API aktif.

> **Disclaimer deployment:** Proses deployment dilakukan **setelah
> project berhasil diuji secara lokal** dan user telah memastikan
> project sudah benar. Deployment membutuhkan akses atau token
> Railway dari user. Token hanya digunakan untuk kebutuhan
> deployment project ini dan **tidak boleh disimpan di source code,
> dicetak di terminal/log, atau dimasukkan ke file project**.

---

## 20. Catatan Keamanan

- Password user **selalu** disimpan dalam bentuk bcrypt hash.
- `JWT_SECRET` **tidak boleh dibagikan** dan harus diisi dengan
  string acak yang panjang. Jangan menggunakan nilai default
  saat deployment.
- Token Railway/Netlify **tidak boleh** disimpan di source code,
  `.env.example`, atau commit history.
- File `.env` **tidak boleh** di-commit. Hanya `.env.example`
  yang boleh masuk ke repository, dan isinya hanya berisi nama
  variable (tanpa nilai rahasia).
- Hindari hardcode URL database, password, JWT secret, atau
  konfigurasi sensitif lainnya di source code.
- Token deployment hanya digunakan untuk keperluan deployment
  project Sistem KRS ini, tidak untuk project lain.
