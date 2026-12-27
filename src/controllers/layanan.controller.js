const LayananService = require('../services/layanan.service');
const { kirimError } = require('../utils/helper');

// Menampilkan daftar layanan sesuai pencarian
exports.daftar = async (req, res) => {
  try {
    const data = await LayananService.daftar(req.filter);
    res.status(200).json({ success: true, message: 'Data layanan berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menampilkan satu layanan
exports.detail = async (req, res) => {
  try {
    const data = await LayananService.detail(req.idData);
    res.status(200).json({ success: true, message: 'Data layanan berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menambah layanan baru
exports.tambah = async (req, res) => {
  try {
    const data = await LayananService.tambah(req.body);
    res.status(201).json({ success: true, message: 'Layanan berhasil ditambahkan', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Mengubah data layanan
exports.ubah = async (req, res) => {
  try {
    const data = await LayananService.ubah(req.idData, req.body);
    res.status(200).json({ success: true, message: 'Layanan berhasil diubah', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menghapus layanan
exports.hapus = async (req, res) => {
  try {
    await LayananService.hapus(req.idData);
    res.status(200).json({ success: true, message: 'Layanan berhasil dihapus' });
  } catch (error) {
    kirimError(res, error);
  }
};