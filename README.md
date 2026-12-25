# 0129_API_KlinikiOS

REST API untuk aplikasi **Klinik iOS: Aplikasi Pengaduan Kerusakan dan Estimasi Biaya Servis iPhone dan iPad**.

| Informasi | Keterangan |
|---|---|
| Mata kuliah | Pengembangan Aplikasi Mobile (Project Akhir 2026) |
| Pembuat | Meilan Ulfia Nurfari'ah (20240140129) |
| Repo aplikasi mobile | [0129_KlinikiOS](https://github.com/MeilanUlfia/0129_KlinikiOS) |
| Status | Pengembangan (autentikasi selesai) |

## 1. Teknologi

| Bagian | Teknologi |
|---|---|
| Runtime | Node.js 24 |
| Framework | Express.js |
| Database | MySQL 8 (Laragon) dengan mysql2 |
| Autentikasi | jsonwebtoken (access token 15 menit), refresh token 7 hari |
| Hash kata sandi | bcrypt |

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
│   ├── validations
│   └── index.js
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