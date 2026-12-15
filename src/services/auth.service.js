const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const MASA_ACCESS_TOKEN = '15m';
const MASA_REFRESH_TOKEN_HARI = 7;

// Membuat error beserta kode status HTTP
const buatError = (status, pesan) => {
  const error = new Error(pesan);
  error.status = status;
  return error;
};

// Membuat access token JWT berumur 15 menit
const buatAccessToken = (pengguna) =>
  jwt.sign(
    { id_pengguna: pengguna.id_pengguna, peran: pengguna.peran },
    process.env.JWT_SECRET,
    { expiresIn: MASA_ACCESS_TOKEN }
  );

// Mengubah refresh token menjadi hash SHA-256 sebelum disimpan
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

class AuthService {
  // Mendaftarkan akun baru dengan peran pelanggan
  static async registrasi(data) {
    const [terdaftar] = await pool.query(
      'SELECT id_pengguna FROM pengguna WHERE email = ?',
      [data.email]
    );
    if (terdaftar.length > 0) throw buatError(409, 'Email sudah terdaftar');

    const kataSandiHash = await bcrypt.hash(data.kata_sandi, 10);

    try {
      const [hasil] = await pool.query(
        'INSERT INTO pengguna (nama, email, no_hp, kata_sandi, peran) VALUES (?, ?, ?, ?, ?)',
        [data.nama, data.email, data.no_hp, kataSandiHash, 'pelanggan']
      );
      return {
        id_pengguna: hasil.insertId,
        nama: data.nama,
        email: data.email,
        no_hp: data.no_hp,
        peran: 'pelanggan',
      };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw buatError(409, 'Email sudah terdaftar');
      throw error;
    }
  }

  // Memeriksa email dan kata sandi lalu membuat access token dan refresh token
  static async login(email, kataSandi) {
    const [baris] = await pool.query(
      'SELECT id_pengguna, nama, kata_sandi, peran FROM pengguna WHERE email = ?',
      [email]
    );
    const pengguna = baris[0];
    const cocok = pengguna && (await bcrypt.compare(kataSandi, pengguna.kata_sandi));
    if (!cocok) throw buatError(401, 'Email atau kata sandi salah');

    await pool.query(
      'DELETE FROM token_penyegaran WHERE id_pengguna = ? AND kedaluwarsa_pada <= NOW()',
      [pengguna.id_pengguna]
    );

    const refreshToken = crypto.randomBytes(40).toString('hex');
    await pool.query(
      'INSERT INTO token_penyegaran (id_pengguna, token_hash, kedaluwarsa_pada) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
      [pengguna.id_pengguna, hashToken(refreshToken), MASA_REFRESH_TOKEN_HARI]
    );

    return {
      access_token: buatAccessToken(pengguna),
      refresh_token: refreshToken,
      pengguna: {
        id_pengguna: pengguna.id_pengguna,
        nama: pengguna.nama,
        peran: pengguna.peran,
      },
    };
  }

  // Membuat access token baru jika refresh token masih berlaku
  static async refresh(refreshToken) {
    const [baris] = await pool.query(
      `SELECT p.id_pengguna, p.nama, p.peran
         FROM token_penyegaran t
         JOIN pengguna p ON p.id_pengguna = t.id_pengguna
        WHERE t.token_hash = ? AND t.kedaluwarsa_pada > NOW()`,
      [hashToken(refreshToken)]
    );
    const pengguna = baris[0];
    if (!pengguna) throw buatError(401, 'Sesi berakhir, silakan login kembali');

    return { access_token: buatAccessToken(pengguna), pengguna };
  }

  // Menghapus refresh token milik pengguna saat logout
  static async logout(idPengguna, refreshToken) {
    await pool.query(
      'DELETE FROM token_penyegaran WHERE id_pengguna = ? AND token_hash = ?',
      [idPengguna, hashToken(refreshToken)]
    );
  }

  // Mengambil data profil pengguna yang sedang login
  static async profil(idPengguna) {
    const [baris] = await pool.query(
      'SELECT id_pengguna, nama, email, no_hp, peran FROM pengguna WHERE id_pengguna = ?',
      [idPengguna]
    );
    if (baris.length === 0) throw buatError(404, 'Pengguna tidak ditemukan');
    return baris[0];
  }
}

module.exports = AuthService;