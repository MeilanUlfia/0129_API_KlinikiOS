const { tolak, teks, rapikan, namaDataValid } = require('../utils/helper');

const KATEGORI = ['iPhone', 'iPad'];

// Validasi isian tambah dan ubah perangkat
exports.simpan = (req, res, next) => {
  const kategori = teks(req.body.kategori);
  const namaModel = rapikan(req.body.nama_model);

  if (!KATEGORI.includes(kategori)) return tolak(res, 'Kategori harus iPhone atau iPad');
  if (!namaModel) return tolak(res, 'Nama model wajib diisi');
  if (namaModel.length < 2 || namaModel.length > 100) {
    return tolak(res, 'Nama model harus 2–100 karakter');
  }
  if (!namaDataValid(namaModel)) {
    return tolak(res, 'Nama model harus memuat huruf dan hanya boleh berisi huruf, angka, spasi, titik, tanda hubung, atau tanda kurung');
  }

  req.body = { kategori, nama_model: namaModel };
  next();
};

// Validasi kata pencarian nama model dan filter kategori
exports.cari = (req, res, next) => {
  const cari = rapikan(req.query.cari);
  const kategori = teks(req.query.kategori);

  if (cari.length > 100) return tolak(res, 'Kata pencarian maksimal 100 karakter');
  if (kategori && !KATEGORI.includes(kategori)) return tolak(res, 'Kategori harus iPhone atau iPad');

  req.filter = { cari, kategori };
  next();
};