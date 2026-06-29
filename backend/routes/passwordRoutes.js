// backend/routes/passwordRoutes.js
const express = require('express');
const router = express.Router();
const passwordController = require('../controllers/passwordController');

// Solicitar código de recuperación
router.post('/request-reset', passwordController.requestReset);

// Verificar código
router.post('/verify-code', passwordController.verifyCode);

// Restablecer contraseña
router.post('/reset-password', passwordController.resetPassword);

module.exports = router;