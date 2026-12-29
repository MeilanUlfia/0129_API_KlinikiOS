const { tolak, teks, rapikan, ambilId } = require('../utils/helper');
const { hapusFoto } = require('../config/upload');

const STATUS = ['Diadukan', 'Bisa Ditangani', 'Perlu Cek Langsung', 'Tidak Bisa Ditangani'];

// Menolak permintaan sekaligus menghapus foto yang terlanjur diunggah
const tolakDanHapusFoto = (req, res, pesan) => {
  if (req.file) hapusFoto(req.file.filename);
  return tolak(res, pesan);
};

// Validasi isian buat dan ubah pengaduan dari form multipart
exports.simpan = (req, res, next) => {
  const idPerangkat = ambilId(req.body.id_perangkat);
  const keluhan = teks(req.body.keluhan);

  if (!idPerangkat) return tolakDanHapusFoto(req, res, 'Model perangkat wajib dipilih');
  if (!keluhan) return tolakDanHapusFoto(req, res, 'Keluhan wajib diisi');
  if (keluhan.length < 10 || keluhan.length > 1000) {
    return tolakDanHapusFoto(req, res, 'Keluhan harus 10–1000 karakter');
  }
  if (!/[A-Za-z]/.test(keluhan)) return tolakDanHapusFoto(req, res, 'Keluhan harus memuat huruf');

  req.body = {
    id_perangkat: idPerangkat,
    keluhan,
    hapus_foto: req.body.hapus_foto === 'true',
  };
  next();
};

// Validasi kata pencarian dan filter status pengaduan
exports.cari = (req, res, next) => {
  const cari = rapikan(req.query.cari);
  const status = teks(req.query.status);

  if (cari.length > 100) return tolak(res, 'Kata pencarian maksimal 100 karakter');
  if (status && !STATUS.includes(status)) return tolak(res, 'Status pengaduan tidak valid');

  req.filter = { cari, status };
  next();
};

// Validasi hasil analisis Admin untuk status Tidak Bisa Ditangani dan Perlu Cek Langsung
exports.analisis = (req, res, next) => {
  const status = teks(req.body.status);
  const catatan = teks(req.body.catatan_admin);

  if (status !== 'Tidak Bisa Ditangani' && status !== 'Perlu Cek Langsung') {
    return tolak(res, 'Status analisis harus Tidak Bisa Ditangani atau Perlu Cek Langsung');
  }
  let idLayanan = null;
  if (status === 'Tidak Bisa Ditangani') {
    idLayanan = Number.isInteger(req.body.id_layanan) && req.body.id_layanan > 0 ? req.body.id_layanan : null;
    if (!idLayanan) return tolak(res, 'Layanan wajib dipilih');
  }
  if (catatan.length > 500) return tolak(res, 'Catatan Admin maksimal 500 karakter');
  if (catatan && !/[A-Za-z]/.test(catatan)) return tolak(res, 'Catatan Admin harus memuat huruf');

  req.body = { status, id_layanan: idLayanan, catatan_admin: catatan || null };
  next();
};

// Validasi layanan yang dipakai untuk mencari sparepart
exports.cekSparepart = (req, res, next) => {
  const idLayanan = ambilId(req.query.id_layanan);
  if (!idLayanan) return tolak(res, 'Layanan wajib dipilih');
  req.filter = { idLayanan };
  next();
};

exports.STATUS = STATUS;