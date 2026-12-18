const POLA_EMAIL = /^[A-Za-z0-9]+(?:[._%+-][A-Za-z0-9]+)*@[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*(?:\.[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)*\.[A-Za-z]{2,}$/;
const POLA_NO_HP = /^08\d{8,11}$/;
const POLA_NAMA = /^[A-Za-z]+(?: [A-Za-z]+)*$/;

// Mengambil teks yang sudah dirapikan, atau string kosong jika bukan teks
const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

// Mengirim respons 400 dengan pesan kesalahan
const tolak = (res, pesan) => res.status(400).json({ success: false, message: pesan });

// Validasi isian registrasi pelanggan
exports.registrasi = (req, res, next) => {
  const nama = teks(req.body.nama).replace(/\s+/g, ' ');
  const email = teks(req.body.email).toLowerCase();
  const noHp = teks(req.body.no_hp);
  const kataSandi = typeof req.body.kata_sandi === 'string' ? req.body.kata_sandi : '';
  const konfirmasi = typeof req.body.konfirmasi_kata_sandi === 'string' ? req.body.konfirmasi_kata_sandi : '';

  if (!nama) return tolak(res, 'Nama lengkap wajib diisi');
  if (nama.length < 3 || nama.length > 100) return tolak(res, 'Nama lengkap harus 3–100 karakter');
  if (!POLA_NAMA.test(nama)) {
    return tolak(res, 'Nama lengkap hanya boleh berisi huruf dan spasi');
  }
  if (!email) return tolak(res, 'Email wajib diisi');
  if (email.length > 100 || !POLA_EMAIL.test(email)) return tolak(res, 'Format email tidak valid');
  if (!noHp) return tolak(res, 'Nomor HP wajib diisi');
  if (!POLA_NO_HP.test(noHp)) return tolak(res, 'Nomor HP harus diawali 08 dan terdiri dari 10–13 digit');
  if (!kataSandi) return tolak(res, 'Kata sandi wajib diisi');
  if (kataSandi.length < 8 || !/[A-Za-z]/.test(kataSandi) || !/\d/.test(kataSandi)) {
    return tolak(res, 'Kata sandi minimal 8 karakter dan harus berisi huruf dan angka');
  }
  if (!konfirmasi) return tolak(res, 'Konfirmasi kata sandi wajib diisi');
  if (konfirmasi !== kataSandi) return tolak(res, 'Konfirmasi kata sandi tidak sama');

  req.body = { nama, email, no_hp: noHp, kata_sandi: kataSandi };
  next();
};

// Validasi isian login
exports.login = (req, res, next) => {
  const email = teks(req.body.email).toLowerCase();
  const kataSandi = typeof req.body.kata_sandi === 'string' ? req.body.kata_sandi : '';

  if (!email) return tolak(res, 'Email wajib diisi');
  if (!kataSandi) return tolak(res, 'Kata sandi wajib diisi');

  req.body = { email, kata_sandi: kataSandi };
  next();
};

// Validasi refresh token yang dikirim aplikasi
exports.refreshToken = (req, res, next) => {
  const refreshToken = teks(req.body.refresh_token);

  if (!refreshToken) return tolak(res, 'Refresh token wajib dikirim');

  req.body = { refresh_token: refreshToken };
  next();
};