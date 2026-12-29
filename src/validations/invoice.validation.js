const { tolak, teks, rapikan, bilanganBulat } = require('../utils/helper');

// Memeriksa batas biaya jasa dan harga sparepart, sama dengan batas data master
const cekBiaya = (res, biayaJasa, hargaSparepart) => {
  if (biayaJasa === null || biayaJasa < 1000 || biayaJasa > 10000000) {
    return tolak(res, 'Biaya jasa harus bilangan bulat Rp1.000–Rp10.000.000');
  }
  if (hargaSparepart === null || hargaSparepart < 1 || hargaSparepart > 50000000) {
    return tolak(res, 'Harga sparepart harus bilangan bulat Rp1–Rp50.000.000');
  }
  return null;
};

// Validasi isian terbitkan invoice
exports.terbitkan = (req, res, next) => {
  const idPengaduan = bilanganBulat(req.body.id_pengaduan);
  const idLayanan = bilanganBulat(req.body.id_layanan);
  const biayaJasa = bilanganBulat(req.body.biaya_jasa);
  const hargaSparepart = bilanganBulat(req.body.harga_sparepart);
  const catatan = teks(req.body.catatan_admin);

  if (idPengaduan === null || idPengaduan < 1) return tolak(res, 'Pengaduan tidak valid');
  if (idLayanan === null || idLayanan < 1) return tolak(res, 'Layanan wajib dipilih');
  if (cekBiaya(res, biayaJasa, hargaSparepart)) return;
  if (catatan.length > 500) return tolak(res, 'Catatan Admin maksimal 500 karakter');
  if (catatan && !/[A-Za-z]/.test(catatan)) return tolak(res, 'Catatan Admin harus memuat huruf');

  req.body = {
    id_pengaduan: idPengaduan,
    id_layanan: idLayanan,
    biaya_jasa: biayaJasa,
    harga_sparepart: hargaSparepart,
    catatan_admin: catatan || null,
  };
  next();
};

// Validasi isian ubah invoice, hanya biaya dan alasan perubahan
exports.ubah = (req, res, next) => {
  const biayaJasa = bilanganBulat(req.body.biaya_jasa);
  const hargaSparepart = bilanganBulat(req.body.harga_sparepart);
  const alasan = teks(req.body.alasan_perubahan);

  if (cekBiaya(res, biayaJasa, hargaSparepart)) return;
  if (!alasan) return tolak(res, 'Alasan perubahan wajib diisi');
  if (alasan.length < 10 || alasan.length > 500) return tolak(res, 'Alasan perubahan harus 10–500 karakter');
  if (!/[A-Za-z]/.test(alasan)) return tolak(res, 'Alasan perubahan harus memuat huruf');

  req.body = { biaya_jasa: biayaJasa, harga_sparepart: hargaSparepart, alasan_perubahan: alasan };
  next();
};

// Validasi kata pencarian nomor invoice atau nama pelanggan
exports.cari = (req, res, next) => {
  const cari = rapikan(req.query.cari);
  if (cari.length > 100) return tolak(res, 'Kata pencarian maksimal 100 karakter');
  req.filter = { cari };
  next();
};