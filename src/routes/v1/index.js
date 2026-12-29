const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const perangkatRoutes = require('./perangkat.routes');
const layananRoutes = require('./layanan.routes');
const sparepartRoutes = require('./sparepart.routes');
const pengaduanRoutes = require('./pengaduan.routes');
const invoiceRoutes = require('./invoice.routes');

router.use('/auth', authRoutes);
router.use('/perangkat', perangkatRoutes);
router.use('/layanan', layananRoutes);
router.use('/sparepart', sparepartRoutes);
router.use('/pengaduan', pengaduanRoutes);
router.use('/invoice', invoiceRoutes);

module.exports = router;