const { tolak, rapikan, ambilId, namaDataValid, bilanganBulat } = require('../utils/helper');

// Validasi isian tambah dan ubah sparepart
exports.simpan = (req, res, next) => {
  const idPerangkat = bilanganBulat(req.body.id_perangkat);
  const idLayanan = bilanganBulat(req.body.id_layanan);
  const namaSparepart = rapikan(req.body.nama_sparepart);
  const harga = bilanganBulat(req.body.harga);

  if (idPerangkat === null || idPerangkat < 1) return tolak(res, 'Perangkat wajib dipilih');
  if (idLayanan === null || idLayanan < 1) return tolak(res, 'Layanan wajib dipilih');
  if (!namaSparepart) return tolak(res, 'Nama sparepart wajib diisi');
  if (namaSparepart.length < 3 || namaSparepart.length > 150) {
    return tolak(res, 'Nama sparepart harus 3–150 karakter');
  }
  if (!namaDataValid(namaSparepart)) {
    return tolak(res, 'Nama sparepart harus memuat huruf dan hanya boleh berisi huruf, angka, spasi, titik, tanda hubung, atau tanda kurung');
  }
  if (harga === null || harga < 1 || harga > 50000000) {
    return tolak(res, 'Harga harus bilangan bulat Rp1–Rp50.000.000');
  }

  req.body = {
    id_perangkat: idPerangkat,
    id_layanan: idLayanan,
    nama_sparepart: namaSparepart,
    harga,
  };
  next();
};

// Validasi kata pencarian nama sparepart serta filter perangkat dan layanan
exports.cari = (req, res, next) => {
  const cari = rapikan(req.query.cari);
  const idPerangkat = req.query.id_perangkat ? ambilId(req.query.id_perangkat) : 0;
  const idLayanan = req.query.id_layanan ? ambilId(req.query.id_layanan) : 0;

  if (cari.length > 150) return tolak(res, 'Kata pencarian maksimal 150 karakter');
  if (idPerangkat === null) return tolak(res, 'Filter perangkat tidak valid');
  if (idLayanan === null) return tolak(res, 'Filter layanan tidak valid');

  req.filter = { cari, idPerangkat, idLayanan };
  next();
};