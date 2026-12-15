const bcrypt = require('bcrypt');
const pool = require('../src/config/database');

// Membuat akun Admin jika belum ada di database
const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL.toLowerCase();

  try {
    const [terdaftar] = await pool.query(
      'SELECT id_pengguna FROM pengguna WHERE email = ?',
      [email]
    );

    if (terdaftar.length > 0) {
      console.log(`Akun Admin ${email} sudah ada`);
    } else {
      const kataSandiHash = await bcrypt.hash(process.env.ADMIN_KATA_SANDI, 10);
      await pool.query(
        'INSERT INTO pengguna (nama, email, no_hp, kata_sandi, peran) VALUES (?, ?, ?, ?, ?)',
        [process.env.ADMIN_NAMA, email, process.env.ADMIN_NO_HP, kataSandiHash, 'admin']
      );
      console.log(`Akun Admin ${email} berhasil dibuat`);
    }
  } catch (error) {
    console.error('Seed akun Admin gagal:', error.message);
  } finally {
    await pool.end();
  }
};

seedAdmin();