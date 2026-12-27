const { tolak, rapikan, namaDataValid, bilanganBulat } = require('../utils/helper');

// Validasi isian tambah dan ubah layanan
exports.simpan = (req, res, next) => {
  const namaLayanan = rapikan(req.body.nama_layanan);
  const biayaJasa = bilanganBulat(req.body.biaya_jasa);

  if (!namaLayanan) return tolak(res, 'Nama layanan wajib diisi');
  if (namaLayanan.length < 3 || namaLayanan.length > 100) {
    return tolak(res, 'Nama layanan harus 3–100 karakter');
  }
  if (!namaDataValid(namaLayanan)) {
    return tolak(res, 'Nama layanan harus memuat huruf dan hanya boleh berisi huruf, angka, spasi, titik, tanda hubung, atau tanda kurung');
  }
  if (biayaJasa === null || biayaJasa < 1000 || biayaJasa > 10000000) {
    return tolak(res, 'Biaya jasa harus bilangan bulat Rp1.000–Rp10.000.000');
  }

  req.body = { nama_layanan: namaLayanan, biaya_jasa: biayaJasa };
  next();
};

// Validasi kata pencarian nama layanan
exports.cari = (req, res, next) => {
  const cari = rapikan(req.query.cari);

  if (cari.length > 100) return tolak(res, 'Kata pencarian maksimal 100 karakter');

  req.filter = { cari };
  next();
};