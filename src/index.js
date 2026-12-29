const express = require('express');
const path = require('path');
const pool = require('./config/database');
const routes = require('./routes/v1');

const app = express();
app.use(express.json());
// Foto pengaduan dapat dibuka melalui alamat /uploads/pengaduan/nama-berkas
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.use('/api/v1', routes);

const PORT = process.env.PORT;

// Mengecek koneksi database lalu menjalankan server
const mulaiServer = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('Database klinik_ios terhubung');
    app.listen(PORT, () => {
      console.log(`Server berjalan di port ${PORT}`);
    });
  } catch (error) {
    console.error('Koneksi database gagal:', error.message);
    process.exit(1);
  }
};

mulaiServer();