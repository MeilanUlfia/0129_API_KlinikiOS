const InvoiceService = require('../services/invoice.service');
const { kirimError } = require('../utils/helper');

// Menampilkan daftar invoice sesuai pencarian
exports.daftar = async (req, res) => {
  try {
    const data = await InvoiceService.daftar(req.filter);
    res.status(200).json({ success: true, message: 'Data invoice berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menampilkan satu invoice untuk Admin atau Pelanggan pemiliknya
exports.detail = async (req, res) => {
  try {
    const data = await InvoiceService.detail(req.idData, req.pengguna);
    res.status(200).json({ success: true, message: 'Data invoice berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menerbitkan invoice dari hasil analisis
exports.terbitkan = async (req, res) => {
  try {
    const data = await InvoiceService.terbitkan(req.body);
    res.status(201).json({ success: true, message: 'Invoice berhasil diterbitkan', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Mengubah biaya invoice beserta alasannya
exports.ubah = async (req, res) => {
  try {
    const data = await InvoiceService.ubah(req.idData, req.body);
    res.status(200).json({ success: true, message: 'Invoice berhasil diubah', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menghapus invoice dan mengembalikan status pengaduan
exports.hapus = async (req, res) => {
  try {
    await InvoiceService.hapus(req.idData);
    res.status(200).json({ success: true, message: 'Invoice berhasil dihapus' });
  } catch (error) {
    kirimError(res, error);
  }
};