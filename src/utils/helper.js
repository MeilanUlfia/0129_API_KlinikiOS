// Membuat error beserta kode status HTTP
const buatError = (status, pesan) => {
  const error = new Error(pesan);
  error.status = status;
  return error;
};

// Mengirim respons error sesuai kode status dari service
const kirimError = (res, error) => {
  if (!error.status) console.error(error);
  res.status(error.status || 500).json({
    success: false,
    message: error.status ? error.message : 'Terjadi kesalahan pada server',
  });
};

// Mengirim respons 400 dengan pesan kesalahan
const tolak = (res, pesan) => res.status(400).json({ success: false, message: pesan });

// Mengambil teks yang sudah dirapikan, atau string kosong jika bukan teks
const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

// Merapikan nama: spasi di awal dan akhir dibuang, spasi berlebih dijadikan satu
const rapikan = (nilai) => teks(nilai).replace(/\s+/g, ' ');

// Mengubah parameter id menjadi angka, atau null jika bukan bilangan bulat positif
const ambilId = (nilai) => (/^[1-9]\d*$/.test(String(nilai)) ? Number(nilai) : null);

// Nama data master diawali huruf atau angka, berisi huruf, angka, spasi, titik, tanda hubung,
// atau tanda kurung, dan memuat minimal satu huruf
const namaDataValid = (nama) => /^[A-Za-z0-9][A-Za-z0-9 .()-]*$/.test(nama) && /[A-Za-z]/.test(nama);

// Mengembalikan angka jika nilai berupa bilangan bulat, atau null jika bukan
const bilanganBulat = (nilai) => (Number.isInteger(nilai) ? nilai : null);

// Menyiapkan kata pencarian untuk LIKE agar tanda % dan _ dibaca sebagai teks biasa
const polaCari = (kata) => `%${kata.replace(/[\\%_]/g, '\\$&')}%`;

// Memeriksa parameter id pada URL lalu menyimpannya di req.idData
const cekId = (label) => (req, res, next) => {
  const id = ambilId(req.params.id);
  if (!id) return tolak(res, `ID ${label} tidak valid`);
  req.idData = id;
  next();
};

module.exports = {
  buatError,
  kirimError,
  tolak,
  teks,
  rapikan,
  ambilId,
  namaDataValid,
  bilanganBulat,
  polaCari,
  cekId,
};