const express = require('express');
const router = express.Router();
const authController = require('../../controllers/auth.controller');
const authValidation = require('../../validations/auth.validation');
const { verifikasiToken } = require('../../middlewares/auth.middleware');

router.post('/registrasi', authValidation.registrasi, authController.registrasi);
router.post('/login', authValidation.login, authController.login);
router.post('/refresh', authValidation.refreshToken, authController.refresh);
router.post('/logout', verifikasiToken, authValidation.refreshToken, authController.logout);
router.get('/profil', verifikasiToken, authController.profil);

module.exports = router;