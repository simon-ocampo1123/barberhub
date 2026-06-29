const express = require("express");
const router = express.Router();
const { insertarBarbero, obtenerBarberos, editarBarbero, eliminarBarbero } = require('../controllers/barberController');
const upload = require('../config/multer'); 

// Crear un nuevo barbero
router.post('/', upload.single('foto'), insertarBarbero);

//obtener el barbero
router.get('/', obtenerBarberos);

//editar barbero
router.put('/:id', upload.single('foto'), editarBarbero);

// Eliminar barbero
router.delete('/:id', eliminarBarbero);

module.exports = router;