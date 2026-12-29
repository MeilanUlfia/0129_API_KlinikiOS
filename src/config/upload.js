const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { tolak } = require('../utils/helper');

const FOLDER_FOTO = path.join(__dirname, '..', '..', 'uploads', 'pengaduan');
const UKURAN_MAKS_FOTO = 4 * 1024 * 1024;
const JENIS_FOTO = { 'image/jpeg': '.jpg', 'image/png': '.png' };

fs.mkdirSync(FOLDER_FOTO, { recursive: true });

// Foto disimpan di folder uploads/pengaduan dengan nama acak
const unggah = multer({
  storage: multer.diskStorage({
    destination: FOLDER_FOTO,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + JENIS_FOTO[file.mimetype]),
  }),
  limits: { fileSize: UKURAN_MAKS_FOTO, files: 1 },
  fileFilter: (req, file, cb) => {
    if (JENIS_FOTO[file.mimetype]) return cb(null, true);
    const error = new Error('Foto harus berformat JPG atau PNG');
    error.status = 400;
    cb(error);
  },
});

// Menerima satu foto pada field "foto", kesalahan unggah dikirim sebagai respons 400
const unggahFoto = (req, res, next) => {
  unggah.single('foto')(req, res, (error) => {
    if (!error) return next();
    if (error.code === 'LIMIT_FILE_SIZE') return tolak(res, 'Ukuran foto maksimal 4 MB');
    if (error.status === 400) return tolak(res, error.message);
    if (error instanceof multer.MulterError) return tolak(res, 'Foto tidak dapat diunggah');
    next(error);
  });
};

// Menghapus berkas foto dari folder, kesalahan diabaikan jika berkas sudah tidak ada
const hapusFoto = (namaBerkas) => {
  if (!namaBerkas) return;
  fs.unlink(path.join(FOLDER_FOTO, path.basename(namaBerkas)), () => {});
};

module.exports = { unggahFoto, hapusFoto };