const express = require('express');
const router = express.Router();
const layananController = require('../../controllers/layanan.controller');
const layananValidation = require('../../validations/layanan.validation');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { cekId } = require('../../utils/helper');

router.use(verifikasiToken, cekPeran('admin'));

router.get('/', layananValidation.cari, layananController.daftar);
router.get('/:id', cekId('layanan'), layananController.detail);
router.post('/', layananValidation.simpan, layananController.tambah);
router.put('/:id', cekId('layanan'), layananValidation.simpan, layananController.ubah);
router.delete('/:id', cekId('layanan'), layananController.hapus);

module.exports = router;