const express = require('express');
const router = express.Router();
const citasController = require('../controllers/citasController');

router.post('/', citasController.createCita);

// Obtener citas de un usuario específico
router.get('/usuario/:id', citasController.getUserCitas);

module.exports = router;
