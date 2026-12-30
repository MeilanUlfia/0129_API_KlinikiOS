# 0129_API_KlinikiOS

REST API untuk aplikasi **Klinik iOS: Aplikasi Pengaduan Kerusakan dan Estimasi Biaya Servis iPhone dan iPad**.

| Informasi | Keterangan |
|---|---|
| Mata kuliah | Pengembangan Aplikasi Mobile (Project Akhir 2026) |
| Pembuat | Meilan Ulfia Nurfari'ah (20240140129) |
| Repo aplikasi mobile | [0129_KlinikiOS](https://github.com/MeilanUlfia/0129_KlinikiOS) |
| Status | Seluruh endpoint selesai dan diuji |

## 1. Teknologi

| Bagian | Teknologi |
|---|---|
| Runtime | Node.js 24 |
| Framework | Express.js |
| Database | MySQL 8 (Laragon) dengan mysql2 |
| Autentikasi | jsonwebtoken (access token 15 menit), refresh token 7 hari |
| Hash kata sandi | bcrypt |
| Unggah foto | multer (JPG/PNG, maksimal 4 MB) |

## 2. Struktur Folder

```
0129_API_KlinikiOS
├── database
│   ├── klinik_ios.sql
│   └── seed-admin.js
├── src
│   ├── config
│   ├── controllers
│   ├── middlewares
│   ├── routes/v1
│   ├── services
│   ├── utils
│   ├── validations
│   └── index.js
├── uploads (foto pengaduan, tidak di-commit)
├── .env.example
└── package.json
```

## 3. Cara Menjalankan

1. Jalankan MySQL di Laragon.
2. Import `database/klinik_ios.sql` melalui HeidiSQL atau phpMyAdmin.
3. Salin `.env.example` menjadi `.env`, lalu isi `JWT_SECRET`.
4. Pasang dependensi:
   ```
   npm install
   ```
5. Buat akun Admin:
   ```
   npm run seed:admin
   ```
6. Jalankan server:
   ```
   npm run dev
   ```
   Server berjalan di `http://localhost:3000/api/v1`.

## 4. Akun Admin Demo

| Email | Kata Sandi |
|---|---|
| admin@klinikios.com | Admin12345 |

## 5. Endpoint

| Metode | Endpoint | Keterangan | Token |
|---|---|---|---|
| POST | `/auth/registrasi` | Registrasi akun pelanggan | Tidak |
| POST | `/auth/login` | Login admin atau pelanggan | Tidak |
| POST | `/auth/refresh` | Meminta access token baru | Tidak |
| GET | `/auth/profil` | Melihat profil pengguna | Ya |
| POST | `/auth/logout` | Logout dan menghapus refresh token | Ya |
| GET | `/perangkat` | Daftar perangkat, query `cari` dan `kategori` | Ya |
| GET | `/perangkat/:id` | Detail perangkat | Ya (Admin) |
| POST | `/perangkat` | Menambah perangkat | Ya (Admin) |
| PUT | `/perangkat/:id` | Mengubah perangkat | Ya (Admin) |
| DELETE | `/perangkat/:id` | Menghapus perangkat yang tidak dipakai sparepart atau pengaduan | Ya (Admin) |
| GET | `/layanan` | Daftar layanan, query `cari` | Ya (Admin) |
| GET | `/layanan/:id` | Detail layanan | Ya (Admin) |
| POST | `/layanan` | Menambah layanan | Ya (Admin) |
| PUT | `/layanan/:id` | Mengubah layanan | Ya (Admin) |
| DELETE | `/layanan/:id` | Menghapus layanan yang tidak dipakai sparepart atau pengaduan | Ya (Admin) |
| GET | `/sparepart` | Daftar sparepart, query `cari`, `id_perangkat`, dan `id_layanan` | Ya (Admin) |
| GET | `/sparepart/:id` | Detail sparepart | Ya (Admin) |
| POST | `/sparepart` | Menambah sparepart | Ya (Admin) |
| PUT | `/sparepart/:id` | Mengubah sparepart | Ya (Admin) |
| DELETE | `/sparepart/:id` | Menghapus sparepart | Ya (Admin) |
| GET | `/pengaduan` | Daftar pengaduan, query `cari` dan `status`; Pelanggan hanya melihat miliknya | Ya |
| GET | `/pengaduan/ringkasan` | Jumlah pengaduan per status | Ya (Admin) |
| GET | `/pengaduan/:id` | Detail pengaduan; Pelanggan hanya miliknya | Ya |
| POST | `/pengaduan` | Membuat pengaduan (multipart, foto opsional) | Ya (Pelanggan) |
| PUT | `/pengaduan/:id` | Mengubah pengaduan berstatus Diadukan, termasuk ganti atau hapus foto | Ya (Pelanggan) |
| DELETE | `/pengaduan/:id` | Menghapus pengaduan berstatus Diadukan | Ya (Pelanggan) |
| GET | `/pengaduan/:id/cek-sparepart` | Cek sparepart untuk perangkat pengaduan dan query `id_layanan` | Ya (Admin) |
| PUT | `/pengaduan/:id/analisis` | Menetapkan status Tidak Bisa Ditangani (jika sparepart tidak tersedia) atau Perlu Cek Langsung | Ya (Admin) |
| GET | `/invoice` | Daftar invoice, query `cari` (nomor invoice atau nama pelanggan) | Ya (Admin) |
| GET | `/invoice/:id` | Detail invoice; Pelanggan hanya miliknya | Ya |
| POST | `/invoice` | Menerbitkan invoice dari pengaduan berstatus Diadukan dan mengubah status menjadi Bisa Ditangani | Ya (Admin) |
| PUT | `/invoice/:id` | Mengubah biaya invoice dengan alasan perubahan | Ya (Admin) |
| DELETE | `/invoice/:id` | Menghapus invoice dan mengembalikan status ke Diadukan | Ya (Admin) |

Foto pengaduan dapat dibuka melalui `http://localhost:3000/uploads/pengaduan/<nama-file>`.

Format respons:

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {}
}
```

Kode status: `200`/`201` berhasil, `400` data tidak valid, `401` token tidak ada atau kedaluwarsa, `403` akses tanpa hak, `404` data tidak ditemukan, `409` data bentrok.

## 6. Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan REST API Klinik iOS berdasarkan riwayat git commit:

### 🗓️ Minggu 6 (14 – 20 Desember 2026)

- **Setup Database** (`e924e44`): Skema MySQL `klinik_ios` berisi tabel pengguna, perangkat, layanan, sparepart, pengaduan, invoice, dan tabel refresh token.
- **Setup Project Express** (`391f885`, `eca6720`): Inisialisasi project, `.gitignore`, dan koneksi database dengan mysql2.
- **Autentikasi** (`a6fcf6e`, `3d3856d`, `866c74a`, `1a342c9`, `89e8108`, `0f18cf5`): Registrasi, login, refresh token, logout, profil, middleware token dan peran, serta seeder akun Admin.
- **Validasi Registrasi** (`50611f9`): Nama lengkap hanya boleh berisi huruf dan spasi, spasi berlebih dirapikan, dan format email diperketat agar sama dengan aplikasi Android.

### 🗓️ Minggu 7 (21 – 27 Desember 2026)

- **Dokumentasi Progress** (`bda1832`): README API diperbarui dengan progress validasi registrasi. Pengerjaan minggu ini berfokus pada navigasi dan pengujian autentikasi di aplikasi Android ([0129_KlinikiOS](https://github.com/MeilanUlfia/0129_KlinikiOS)), yang memakai endpoint autentikasi dari repo ini.

### 🗓️ Minggu 8 (28 Desember 2026 – 3 Januari 2027)

- **Fungsi Bantu Bersama** (`0388677`): Folder `utils` berisi fungsi pembuat error, perapian teks, pemeriksaan id, aturan nama data master, dan pola pencarian.
- **Kelola Perangkat** (`72fa5ee`, `5b6423b`, `19f7180`): Validasi, service, controller, dan route perangkat dengan pencarian nama model dan filter kategori. Perangkat dapat dilihat Admin dan Pelanggan, sedangkan tambah, ubah, dan hapus hanya untuk Admin.
- **Kelola Layanan** (`f4bfb7c`, `a057393`, `4895dcc`): Validasi nama layanan 3–100 karakter dan biaya jasa Rp1.000–Rp10.000.000, pencarian nama layanan, serta penolakan nama yang sudah terdaftar.
- **Kelola Sparepart** (`f88ee75`, `74df19d`, `ebc7e66`): Validasi nama sparepart 3–150 karakter dan harga Rp1–Rp50.000.000, pencarian nama, filter perangkat dan layanan, serta penolakan kombinasi perangkat dan layanan yang sudah memiliki sparepart.
- **Pendaftaran Route** (`d36b6c8`): Route perangkat, layanan, dan sparepart di `routes/v1`.
- **Pengujian REST Client**: Tambah, lihat, dan cari data, data tidak valid, data duplikat, hapus perangkat yang masih dipakai sparepart, serta penolakan akses Pelanggan ke endpoint khusus Admin.
- **Unggah Foto** (`f768a7a`, `e72031e`): Paket multer, penyimpanan foto dengan nama acak di folder `uploads/pengaduan`, batas JPG/PNG maksimal 4 MB, dan alamat statis `/uploads`.
- **Kelola Pengaduan** (`893f2c0`, `194aa60`, `7f92d5c`): Validasi keluhan 10–1000 karakter, buat, lihat, ubah, hapus, dan cari pengaduan, ringkasan per status, cek sparepart, serta analisis. Pelanggan hanya dapat mengakses pengaduan miliknya dan hanya dapat mengubah atau menghapus saat berstatus Diadukan.
- **Kelola Invoice** (`f99433a`, `6517b0c`, `ec92244`): Validasi biaya dan alasan perubahan, terbitkan invoice dalam transaksi dengan nomor `INV-YYYYMMDD-XXXX` dan salinan nama serta harga, ubah biaya dengan alasan, hapus invoice yang mengembalikan pengaduan ke Diadukan dengan catatan pembatalan, serta pencarian invoice.
- **Pendaftaran Route** (`bbbe644`): Route pengaduan dan invoice di `routes/v1`.
- **Validasi Huruf** (`b99a659`): Keluhan, catatan Admin, dan alasan perubahan wajib memuat huruf sehingga isian yang hanya berisi simbol ditolak.
- **Penyesuaian Aturan Analisis dan Invoice** (`67c3d2f`, `c22fc31`): Invoice hanya dapat diterbitkan dari pengaduan berstatus Diadukan, dan status Tidak Bisa Ditangani ditolak jika sparepart untuk perangkat dan layanan tersebut tersedia.
- **Pengujian REST Client Pengaduan dan Invoice**: Buat pengaduan dengan dan tanpa foto, keluhan terlalu pendek atau tanpa huruf, penolakan Admin membuat pengaduan, ringkasan per status, cek sparepart, invoice ganda, ubah pengaduan yang sudah dianalisis, alasan perubahan yang tidak cukup, ubah dan hapus invoice, serta analisis Perlu Cek Langsung.
