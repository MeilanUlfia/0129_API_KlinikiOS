const express = require('express');
const router = express.Router();
const sparepartController = require('../../controllers/sparepart.controller');
const sparepartValidation = require('../../validations/sparepart.validation');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { cekId } = require('../../utils/helper');

router.use(verifikasiToken, cekPeran('admin'));

router.get('/', sparepartValidation.cari, sparepartController.daftar);
router.get('/:id', cekId('sparepart'), sparepartController.detail);
router.post('/', sparepartValidation.simpan, sparepartController.tambah);
router.put('/:id', cekId('sparepart'), sparepartValidation.simpan, sparepartController.ubah);
router.delete('/:id', cekId('sparepart'), sparepartController.hapus);

module.exports = router;