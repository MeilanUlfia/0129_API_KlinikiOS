const PengaduanService = require('../services/pengaduan.service');
const { kirimError } = require('../utils/helper');

// Menambahkan alamat lengkap foto agar dapat ditampilkan aplikasi
const tambahFotoUrl = (req, data) => ({
  ...data,
  foto_url: data.foto_path ? `${req.protocol}://${req.get('host')}/uploads/pengaduan/${data.foto_path}` : null,
});

// Menampilkan daftar pengaduan sesuai peran, pencarian, dan filter status
exports.daftar = async (req, res) => {
  try {
    const data = await PengaduanService.daftar(req.pengguna, req.filter);
    res.status(200).json({
      success: true,
      message: 'Data pengaduan berhasil diambil',
      data: data.map((item) => tambahFotoUrl(req, item)),
    });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menampilkan jumlah pengaduan per status untuk dashboard Admin
exports.ringkasan = async (req, res) => {
  try {
    const data = await PengaduanService.ringkasan();
    res.status(200).json({ success: true, message: 'Ringkasan pengaduan berhasil diambil', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menampilkan satu pengaduan
exports.detail = async (req, res) => {
  try {
    const data = await PengaduanService.detail(req.idData, req.pengguna);
    res.status(200).json({ success: true, message: 'Data pengaduan berhasil diambil', data: tambahFotoUrl(req, data) });
  } catch (error) {
    kirimError(res, error);
  }
};

// Membuat pengaduan baru beserta foto opsional
exports.tambah = async (req, res) => {
  try {
    const data = await PengaduanService.tambah(req.pengguna, req.body, req.file ? req.file.filename : null);
    res.status(201).json({ success: true, message: 'Pengaduan berhasil dikirim', data: tambahFotoUrl(req, data) });
  } catch (error) {
    kirimError(res, error);
  }
};

// Mengubah pengaduan berstatus Diadukan
exports.ubah = async (req, res) => {
  try {
    const data = await PengaduanService.ubah(req.idData, req.pengguna, req.body, req.file ? req.file.filename : null);
    res.status(200).json({ success: true, message: 'Pengaduan berhasil diubah', data: tambahFotoUrl(req, data) });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menghapus pengaduan berstatus Diadukan
exports.hapus = async (req, res) => {
  try {
    await PengaduanService.hapus(req.idData, req.pengguna);
    res.status(200).json({ success: true, message: 'Pengaduan berhasil dihapus' });
  } catch (error) {
    kirimError(res, error);
  }
};

// Mencari sparepart untuk perangkat pengaduan dan layanan yang dipilih
exports.cekSparepart = async (req, res) => {
  try {
    const data = await PengaduanService.cekSparepart(req.idData, req.filter.idLayanan);
    res.status(200).json({ success: true, message: 'Sparepart tersedia', data });
  } catch (error) {
    kirimError(res, error);
  }
};

// Menyimpan hasil analisis tanpa invoice
exports.analisis = async (req, res) => {
  try {
    const data = await PengaduanService.analisis(req.idData, req.body);
    res.status(200).json({ success: true, message: 'Hasil analisis berhasil disimpan', data: tambahFotoUrl(req, data) });
  } catch (error) {
    kirimError(res, error);
  }
};