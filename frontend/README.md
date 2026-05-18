# Frontend Sistem KRS

Frontend Sistem KRS adalah aplikasi web **ReactJS** untuk Sistem KRS
sederhana. Aplikasi ini digunakan oleh tiga role utama: **tata_usaha**,
**dosen**, dan **mahasiswa**. Frontend terhubung ke backend
**ExpressJS** melalui REST API yang sudah disiapkan di folder
`../backend`.

UI dirancang dengan gaya **modern minimalis untuk sistem akademik
kampus** — bersih, rapi, profesional, dan mudah dibaca, namun tetap
tidak berlebihan.

---

## 1. Deskripsi Singkat

Frontend ini memiliki tanggung jawab:

- Menyediakan halaman **login** dengan validasi sederhana.
- Menyimpan **JWT** hasil login pada `localStorage` dan menyertakannya
  pada setiap request berikutnya.
- Menyediakan **dashboard** ringkas dengan statistik dasar.
- Menyediakan halaman manajemen **dosen**, **mahasiswa**, dan
  **user** dengan CRUD penuh untuk `tata_usaha` dan tampilan
  read-only yang sudah difilter untuk role `dosen` & `mahasiswa`.
- Menerapkan **protected route** dan **role-based route** sehingga
  pengguna tidak bisa mengakses halaman yang bukan haknya.
- Menampilkan halaman **Not Found** dan **Unauthorized** yang rapi.

Validasi akses sebenarnya **tetap dilakukan di backend**; frontend
hanya menyembunyikan menu/tombol yang tidak relevan dengan role.

---

## 2. Tech Stack

| Teknologi          | Versi minimum | Fungsi dalam project                                              |
| ------------------ | ------------- | ----------------------------------------------------------------- |
| Node.js            | 18.x          | Runtime untuk Vite dan tooling                                    |
| ReactJS            | 18.3          | Library UI utama                                                  |
| Vite               | 5.4           | Build tool / dev server cepat untuk React                         |
| React Router DOM   | 6.26          | Routing client-side, protected route, role-based route            |
| Axios              | 1.7           | HTTP client untuk memanggil backend                               |
| Tailwind CSS       | 3.4           | Styling utility-first untuk tampilan modern minimalis             |
| PostCSS / Autoprefixer | 8.4 / 10.4| Plugin yang dipakai Tailwind di belakang layar                    |

> Frontend **tidak** menggunakan library state management eksternal
> seperti Redux/Zustand. State global hanya pada `AuthContext`, dan
> state per halaman menggunakan `useState` lokal — cukup untuk
> ruang lingkup sistem ini dan mempermudah pemeliharaan.

---

## 3. Fitur Frontend

- **Login Page** — form username/password, redirect ke dashboard
  setelah berhasil.
- **Dashboard** — ringkasan jumlah dosen, mahasiswa, user; daftar
  dosen & mahasiswa terbaru; greeting per waktu hari.
- **Halaman Dosen** — list dengan kolom NIDN, nama, email, no HP.
  `tata_usaha` dapat menambah/edit/hapus melalui modal form;
  `dosen`/`mahasiswa` hanya bisa melihat (read-only) dengan data
  yang sudah difilter oleh backend.
- **Halaman Mahasiswa** — list dengan kolom NIM, nama, prodi, angkatan,
  dosen pengampu, email. `tata_usaha` punya CRUD penuh termasuk
  pemilihan dosen pengampu dari dropdown.
- **Halaman User** — khusus `tata_usaha`. Mendukung pembuatan akun
  user beserta role dan keterhubungan ke dosen/mahasiswa.
- **Logout** — membersihkan token & user di `localStorage`, kembali
  ke halaman login.
- **Protected Route** — semua halaman utama membutuhkan login.
- **Role-based Route** — halaman `/user` hanya dapat diakses oleh
  role `tata_usaha`.
- **Halaman Unauthorized & Not Found** — tampilan rapi untuk error
  akses dan rute yang tidak ditemukan.
- **Responsive layout** — sidebar pada desktop, drawer pada mobile.

---

## 4. Struktur Folder Frontend

```
frontend/
  src/
    api/
      axiosInstance.js          # konfigurasi axios + interceptor token
      authApi.js
      dosenApi.js
      mahasiswaApi.js
      userApi.js
    components/
      common/
        Button.jsx
        Input.jsx
        Modal.jsx
        Table.jsx
      layout/
        Sidebar.jsx
        Navbar.jsx
        MainLayout.jsx
      protected/
        ProtectedRoute.jsx
        RoleRoute.jsx
    context/
      AuthContext.jsx           # state user/token global + login/logout
    hooks/
      useAuth.js                # konsumsi AuthContext
    pages/
      LoginPage.jsx
      DashboardPage.jsx
      DosenPage.jsx
      MahasiswaPage.jsx
      UserPage.jsx
      NotFoundPage.jsx
      UnauthorizedPage.jsx
    routes/
      AppRoutes.jsx             # konfigurasi seluruh rute
    utils/
      role.js                   # konstanta role + helper
      storage.js                # wrapper localStorage untuk token/user
    App.jsx
    main.jsx
    index.css                   # Tailwind base + komponen .btn/.input/.card
  .env.example
  index.html
  package.json
  postcss.config.js
  tailwind.config.js
  vite.config.js
  README.md
```

Tanggung jawab setiap folder:

- **api** — wrapper Axios per resource. `axiosInstance` menambahkan
  header `Authorization: Bearer <token>` secara otomatis dan
  menangani response 401 (redirect ke `/login`).
- **components/common** — komponen reusable: `Button`, `Input`
  (mendukung `<input>` dan `<select>` via prop `as`), `Modal`,
  dan `Table`.
- **components/layout** — `Sidebar`, `Navbar`, `MainLayout`. Menu
  pada sidebar disaring berdasarkan role user.
- **components/protected** — `ProtectedRoute` (wajib login),
  `RoleRoute` (cek role).
- **context** — `AuthContext` menyimpan token & user, melakukan
  hydration `/auth/me` saat aplikasi pertama kali dimuat jika
  token ada.
- **hooks** — `useAuth` untuk konsumsi context.
- **pages** — halaman per rute.
- **routes** — `AppRoutes` mengatur seluruh rute.
- **utils** — `role.js` (konstanta, label, badge style),
  `storage.js` (akses `localStorage`).

---

## 5. Halaman Aplikasi

| Halaman              | Rute             | Akses                            | Keterangan                                                                                                    |
| -------------------- | ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Login                | `/login`         | Public                           | Form username & password, terdapat info akun demo                                                             |
| Dashboard            | `/dashboard`     | Semua role yang sudah login      | Ringkasan jumlah data dan daftar terbaru                                                                      |
| Dosen                | `/dosen`         | Semua role yang sudah login      | `tata_usaha`: CRUD penuh. `dosen`/`mahasiswa`: read-only, data difilter backend                               |
| Mahasiswa            | `/mahasiswa`     | Semua role yang sudah login      | `tata_usaha`: CRUD penuh. `dosen`: hanya mahasiswa di bawahnya. `mahasiswa`: hanya dirinya sendiri              |
| User                 | `/user`          | `tata_usaha`                     | CRUD user beserta role dan keterhubungan ke dosen/mahasiswa                                                   |
| Unauthorized         | `/unauthorized`  | Public                           | Ditampilkan ketika role tidak punya akses ke halaman tertentu                                                 |
| Not Found            | `*`              | Public                           | Ditampilkan ketika URL tidak dikenali                                                                          |

---

## 6. Role-Based Access di Frontend

- Menu di `Sidebar` disaring berdasarkan `user.role` — menu **User**
  hanya muncul untuk `tata_usaha`.
- Tombol **Tambah / Edit / Hapus** pada halaman Dosen & Mahasiswa
  hanya muncul ketika user adalah `tata_usaha`.
- Halaman utama dibungkus `ProtectedRoute` (memastikan ada token).
  Halaman `/user` tambahan dibungkus `RoleRoute` dengan
  `allow={[ROLES.TATA_USAHA]}`.
- Apabila token hilang/expired, `axiosInstance` akan otomatis
  membersihkan storage dan mengarahkan kembali ke `/login`.
- **Catatan penting:** Frontend hanya melakukan *filtering visual*.
  Validasi akses utama tetap dilakukan oleh backend, sehingga
  manipulasi langsung melalui URL atau request HTTP tidak akan
  meloloskan akses yang seharusnya ditolak.

---

## 7. Environment Variable Frontend

File `.env.example`:

```env
VITE_API_BASE_URL=
```

| Variable             | Fungsi                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`  | URL dasar API backend, contoh: `http://localhost:5000/api` saat lokal, atau `https://<backend>.up.railway.app/api` di production. |

> Jika `VITE_API_BASE_URL` kosong, frontend akan default ke
> `http://localhost:5000/api`. Untuk deployment, **wajib** diisi
> sesuai URL backend yang aktif.

---

## 8. Cara Install Frontend

Pastikan **Node.js 18+** sudah terpasang.

```bash
# 1. Masuk ke folder frontend
cd frontend

# 2. Install dependency
npm install

# 3. Salin file .env.example menjadi .env
cp .env.example .env

# 4. Isi VITE_API_BASE_URL pada file .env, misal:
#    VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 9. Cara Menjalankan Frontend

```bash
# Mode development (Vite dev server, hot reload)
npm run dev

# Build production
npm run build

# Preview hasil build production secara lokal
npm run preview
```

| Command          | Fungsi                                                                              |
| ---------------- | ----------------------------------------------------------------------------------- |
| `npm run dev`    | Menjalankan Vite dev server pada `http://localhost:5173` dengan hot reload          |
| `npm run build`  | Build aplikasi untuk production ke folder `dist/`                                   |
| `npm run preview`| Menjalankan preview lokal dari hasil build (cocok untuk cek sebelum deploy)         |

---

## 10. Cara Login dan Menguji Frontend

> **Prasyarat:** backend sudah berjalan di
> `http://localhost:5000` dengan `schema.sql` & `seed.sql`
> sudah dijalankan, dan `CLIENT_URL` backend menyertakan
> `http://localhost:5173`.

1. Buka `http://localhost:5173`.
2. Login sebagai **tata_usaha**:
   - Username: `tu_admin`
   - Password: `password123`
3. Cek halaman:
   - Dashboard menampilkan jumlah dosen/mahasiswa/user.
   - Halaman Dosen — coba tambah, edit, hapus dosen.
   - Halaman Mahasiswa — coba tambah mahasiswa dengan memilih dosen pengampu.
   - Halaman User — coba tambah user dengan role berbeda.
4. Logout, kemudian login sebagai **dosen**:
   - Username: `dosen_andi`
   - Password: `password123`
   - Pastikan tombol Tambah/Edit/Hapus **tidak muncul**.
   - Pastikan halaman Mahasiswa hanya menampilkan mahasiswa di bawah
     dosen tersebut (Budi & Citra).
   - Pastikan menu **User** tidak ada di sidebar.
5. Logout, kemudian login sebagai **mahasiswa**:
   - Username: `mhs_budi`
   - Password: `password123`
   - Pastikan halaman Dosen hanya menampilkan dosen pengampunya
     (Dr. Andi Pratama).
   - Pastikan halaman Mahasiswa hanya menampilkan data dirinya.
   - Coba akses `http://localhost:5173/user` secara manual — sistem
     mengarahkan ke halaman **Unauthorized**.
6. Klik tombol **Keluar** pada navbar untuk logout.

---

## 11. Alur Frontend ke Backend

1. User mengisi form login dan menekan **Masuk**.
2. Frontend memanggil `POST /api/auth/login` melalui `authApi.login`.
3. Backend memverifikasi password dengan bcrypt dan mengembalikan
   JWT beserta payload user.
4. Frontend menyimpan token & user pada `localStorage` (`storage.js`)
   dan ke dalam `AuthContext`.
5. Untuk request berikutnya, `axiosInstance` otomatis menambahkan
   header `Authorization: Bearer <token>`.
6. Backend memverifikasi token (auth middleware) dan menerapkan
   role middleware + filter di service.
7. Frontend memutuskan tampilan/menu berdasarkan `user.role` di
   context.
8. Saat refresh, `AuthContext` memanggil `GET /api/auth/me` untuk
   memastikan token masih valid dan menghidrasi data user.

---

## 12. Penjelasan UI dan UX

- **Tampilan modern minimalis** dengan palet warna *brand blue*
  (`brand.500–700`) yang formal dan nyaman dilihat.
- **Layout dashboard** — sidebar gelap di kiri (responsive drawer pada
  mobile), header dengan judul halaman + tombol logout, konten
  utama di tengah dengan max-width.
- **Komponen utama**:
  - **Sidebar** dengan menu sesuai role.
  - **Navbar** dengan judul halaman dan info user.
  - **Dashboard card** untuk statistik dan daftar terbaru.
  - **Tabel data** rapi dengan kolom yang relevan dan baris
    interaktif (hover, empty state, kolom Aksi untuk tata_usaha).
  - **Form input** dengan label jelas, error inline, dan dukungan
    field tipe `select` melalui prop `as="select"`.
  - **Modal** untuk Create/Edit dan untuk konfirmasi Hapus.
  - **Halaman error** (404 & 403) dengan ikon, judul jelas, dan
    tombol kembali ke dashboard.
- **Keterbacaan** menjadi prioritas — ukuran font cukup, kontras
  teks dengan background nyaman, spacing tabel longgar, dan
  badge role berwarna konsisten.
- **Konsistensi** — semua tombol menggunakan komponen `Button`,
  semua input menggunakan komponen `Input`, semua tabel menggunakan
  komponen `Table`. Style global ada di `index.css` (Tailwind
  `@layer components`).

---

## 13. Troubleshooting Frontend

| Masalah                                              | Penyebab umum                                                       | Solusi                                                                                                       |
| ---------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Frontend tidak bisa connect ke backend               | Backend belum jalan, `VITE_API_BASE_URL` salah                      | Pastikan backend hidup. Periksa URL pada `.env` (mis. `http://localhost:5000/api`).                          |
| `CORS error` di console browser                      | Origin frontend tidak tercantum di `CLIENT_URL` backend             | Tambahkan URL frontend ke `CLIENT_URL` backend (mis. `http://localhost:5173`). Restart backend.              |
| Token tidak tersimpan / tetap diminta login          | `localStorage` di-clear, mode penjelajahan privat                   | Periksa bahwa tidak memakai mode incognito ekstrem. Coba login ulang.                                        |
| Halaman blank / putih total                          | Build error, atau path import salah                                 | Lihat console & terminal `npm run dev`. Pastikan dependency terinstall (`npm install`).                      |
| Login gagal meskipun seed sudah dijalankan           | Backend menggunakan database berbeda, atau seed belum dijalankan    | Reset database, jalankan ulang `schema.sql` dan `seed.sql`. Pastikan `DB_NAME` backend cocok.                |
| Route tidak bisa diakses (langsung dilempar Login)   | Token sudah expired / dihapus                                       | Login ulang. Jika berulang, periksa `JWT_SECRET` backend tidak berubah-ubah.                                 |
| Build gagal dengan warning Tailwind                  | `tailwind.config.js` tidak menyertakan path file source             | Pastikan `content` di `tailwind.config.js` mencakup `./index.html` dan `./src/**/*.{js,jsx,ts,tsx}`.        |
| API Railway 502 / timeout di production              | Backend Railway belum aktif atau idle, env belum diatur             | Cek status backend Railway, pastikan env variable lengkap dan service sedang berjalan.                       |

---

## 14. Deployment ke Netlify

Frontend ini dirancang untuk dideploy ke **Netlify**. Langkah ringkas:

1. **Push kode** ke repository (GitHub/GitLab/Bitbucket).
2. **Login ke Netlify** lalu pilih *Add new site → Import from Git*.
3. **Pilih repository** Sistem KRS. Jika monorepo, set *Base directory*
   ke `frontend`.
4. **Build settings**:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. **Atur environment variable** di Netlify → *Site settings → Build &
   deploy → Environment*:
   - `VITE_API_BASE_URL` → URL backend Railway,
     contoh: `https://sistem-krs-backend.up.railway.app/api`
6. **Deploy**. Setelah deploy:
   - Buka URL Netlify (mis. `https://sistem-krs.netlify.app`).
   - Pastikan halaman login terbuka, kemudian uji login dengan
     akun seed.
   - Pastikan `CLIENT_URL` di backend Railway sudah mencantumkan
     URL Netlify ini.
7. **SPA routing**: agar route React Router tidak menghasilkan 404
   saat di-refresh, tambahkan file `frontend/public/_redirects`
   berisi:

   ```
   /* /index.html 200
   ```

   (Opsional jika Netlify sudah otomatis mendeteksi `dist/index.html`.)

> **Disclaimer deployment:** Proses deployment dilakukan **setelah
> project berhasil diuji secara lokal** dan user telah memastikan
> project sudah benar. Deployment membutuhkan akses atau token
> Netlify dari user. Token hanya digunakan untuk kebutuhan
> deployment project ini dan **tidak boleh disimpan di source code,
> dicetak di terminal/log, atau dimasukkan ke file project**.

---

## 15. Catatan Keamanan

- Token JWT disimpan di `localStorage`. **Jangan menampilkannya
  sembarangan** (log, screenshot, dsb.).
- Saat `axiosInstance` menerima response **401**, token dan data user
  langsung dihapus dari `localStorage` agar tidak terus dipakai.
- URL API disimpan di environment variable, **tidak** di-hardcode.
- Secret/keys backend (`JWT_SECRET`, kredensial DB, dsb.) **tidak
  boleh** ada di frontend.
- Token Railway dan Netlify **tidak boleh** dimasukkan ke source
  code, `.env.example`, atau commit history.
- File `.env` jangan di-commit. Hanya `.env.example` yang masuk
  ke repository.
