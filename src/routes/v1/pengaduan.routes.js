const express = require('express');
const router = express.Router();
const pengaduanController = require('../../controllers/pengaduan.controller');
const pengaduanValidation = require('../../validations/pengaduan.validation');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { cekId } = require('../../utils/helper');
const { unggahFoto } = require('../../config/upload');

router.use(verifikasiToken);

router.get('/', cekPeran('admin', 'pelanggan'), pengaduanValidation.cari, pengaduanController.daftar);
router.get('/ringkasan', cekPeran('admin'), pengaduanController.ringkasan);
router.get('/:id', cekPeran('admin', 'pelanggan'), cekId('pengaduan'), pengaduanController.detail);
router.post('/', cekPeran('pelanggan'), unggahFoto, pengaduanValidation.simpan, pengaduanController.tambah);
router.put('/:id', cekPeran('pelanggan'), cekId('pengaduan'), unggahFoto, pengaduanValidation.simpan, pengaduanController.ubah);
router.delete('/:id', cekPeran('pelanggan'), cekId('pengaduan'), pengaduanController.hapus);
router.get('/:id/cek-sparepart', cekPeran('admin'), cekId('pengaduan'), pengaduanValidation.cekSparepart, pengaduanController.cekSparepart);
router.put('/:id/analisis', cekPeran('admin'), cekId('pengaduan'), pengaduanValidation.analisis, pengaduanController.analisis);

module.exports = router;