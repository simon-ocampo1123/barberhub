const express = require("express");
const router = express.Router();
const { getBarbers } = require('../controllers/barberHomeController');

router.get("/", getBarbers);

module.exports = router;
