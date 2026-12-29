const express = require('express');
const router = express.Router();
const invoiceController = require('../../controllers/invoice.controller');
const invoiceValidation = require('../../validations/invoice.validation');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { cekId } = require('../../utils/helper');

router.use(verifikasiToken);

router.get('/', cekPeran('admin'), invoiceValidation.cari, invoiceController.daftar);
router.get('/:id', cekPeran('admin', 'pelanggan'), cekId('invoice'), invoiceController.detail);
router.post('/', cekPeran('admin'), invoiceValidation.terbitkan, invoiceController.terbitkan);
router.put('/:id', cekPeran('admin'), cekId('invoice'), invoiceValidation.ubah, invoiceController.ubah);
router.delete('/:id', cekPeran('admin'), cekId('invoice'), invoiceController.hapus);

module.exports = router;