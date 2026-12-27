const AuthService = require('../services/auth.service');
const { kirimError } = require('../utils/helper');

// Registrasi akun pelanggan baru
exports.registrasi = async (req, res) => {
  try {
    const data = await AuthService.registrasi(req.body);
    res.status(201).json({ success: true, message: 'Registrasi berhasil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Login admin atau pelanggan
exports.login = async (req, res) => {
  try {
    const data = await AuthService.login(req.body.email, req.body.kata_sandi);
    res.status(200).json({ success: true, message: 'Login berhasil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Meminta access token baru dengan refresh token
exports.refresh = async (req, res) => {
  try {
    const data = await AuthService.refresh(req.body.refresh_token);
    res.status(200).json({ success: true, message: 'Access token berhasil diperbarui', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Logout dan menghapus refresh token di server
exports.logout = async (req, res) => {
  try {
    await AuthService.logout(req.pengguna.id_pengguna, req.body.refresh_token);
    res.status(200).json({ success: true, message: 'Logout berhasil' });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menampilkan profil pengguna yang sedang login
exports.profil = async (req, res) => {
  try {
    const data = await AuthService.profil(req.pengguna.id_pengguna);
    res.status(200).json({ success: true, message: 'Data profil berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};