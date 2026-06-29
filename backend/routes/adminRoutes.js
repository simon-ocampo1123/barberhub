const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController.js");

// Ruta para obtener las estadísticas del panel de administración
router.get('/', adminController.getDashboardStats);

module.exports = router;
