const jwt = require('jsonwebtoken');

// Memeriksa access token pada header Authorization
const verifikasiToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Akses ditolak, token tidak ada' });
  }

  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    req.pengguna = { id_pengguna: decoded.id_pengguna, peran: decoded.peran };
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token tidak valid atau kedaluwarsa' });
  }
};

// Membatasi endpoint hanya untuk peran tertentu
const cekPeran = (...peranDiizinkan) => (req, res, next) => {
  if (!peranDiizinkan.includes(req.pengguna.peran)) {
    return res.status(403).json({ success: false, message: 'Akses ditolak untuk peran ini' });
  }
  next();
};

module.exports = { verifikasiToken, cekPeran };