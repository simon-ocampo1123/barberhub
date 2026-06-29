const express = require('express');
const { assignPermissions } = require('../controllers/permissionsController');
const router = express.Router();

router.post('/asignar-permisos', assignPermissions);

module.exports = router;