const SparepartService = require('../services/sparepart.service');
const { kirimError } = require('../utils/helper');

// Menampilkan daftar sparepart sesuai pencarian dan filter
exports.daftar = async (req, res) => {
  try {
    const data = await SparepartService.daftar(req.filter);
    res.status(200).json({ success: true, message: 'Data sparepart berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menampilkan satu sparepart
exports.detail = async (req, res) => {
  try {
    const data = await SparepartService.detail(req.idData);
    res.status(200).json({ success: true, message: 'Data sparepart berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menambah sparepart baru
exports.tambah = async (req, res) => {
  try {
    const data = await SparepartService.tambah(req.body);
    res.status(201).json({ success: true, message: 'Sparepart berhasil ditambahkan', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Mengubah data sparepart
exports.ubah = async (req, res) => {
  try {
    const data = await SparepartService.ubah(req.idData, req.body);
    res.status(200).json({ success: true, message: 'Sparepart berhasil diubah', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menghapus sparepart
exports.hapus = async (req, res) => {
  try {
    await SparepartService.hapus(req.idData);
    res.status(200).json({ success: true, message: 'Sparepart berhasil dihapus' });
  } catch (error) {
    kirimError(res, error);
  }
};