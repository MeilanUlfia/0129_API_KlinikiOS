const express = require('express');
const pool = require('./config/database');
const routes = require('./routes/v1');

const app = express();
app.use(express.json());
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