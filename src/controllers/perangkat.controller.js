const PerangkatService = require('../services/perangkat.service');
const { kirimError } = require('../utils/helper');

// Menampilkan daftar perangkat sesuai pencarian dan filter
exports.daftar = async (req, res) => {
  try {
    const data = await PerangkatService.daftar(req.filter);
    res.status(200).json({ success: true, message: 'Data perangkat berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menampilkan satu perangkat
exports.detail = async (req, res) => {
  try {
    const data = await PerangkatService.detail(req.idData);
    res.status(200).json({ success: true, message: 'Data perangkat berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menambah perangkat baru
exports.tambah = async (req, res) => {
  try {
    const data = await PerangkatService.tambah(req.body);
    res.status(201).json({ success: true, message: 'Perangkat berhasil ditambahkan', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Mengubah data perangkat
exports.ubah = async (req, res) => {
  try {
    const data = await PerangkatService.ubah(req.idData, req.body);
    res.status(200).json({ success: true, message: 'Perangkat berhasil diubah', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menghapus perangkat
exports.hapus = async (req, res) => {
  try {
    await PerangkatService.hapus(req.idData);
    res.status(200).json({ success: true, message: 'Perangkat berhasil dihapus' });
  } catch (error) {
    kirimError(res, error);
  }
};