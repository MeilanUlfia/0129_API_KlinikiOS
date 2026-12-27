const express = require('express');
const router = express.Router();
const perangkatController = require('../../controllers/perangkat.controller');
const perangkatValidation = require('../../validations/perangkat.validation');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { cekId } = require('../../utils/helper');

router.use(verifikasiToken);

router.get('/', cekPeran('admin', 'pelanggan'), perangkatValidation.cari, perangkatController.daftar);
router.get('/:id', cekPeran('admin'), cekId('perangkat'), perangkatController.detail);
router.post('/', cekPeran('admin'), perangkatValidation.simpan, perangkatController.tambah);
router.put('/:id', cekPeran('admin'), cekId('perangkat'), perangkatValidation.simpan, perangkatController.ubah);
router.delete('/:id', cekPeran('admin'), cekId('perangkat'), perangkatController.hapus);

module.exports = router;