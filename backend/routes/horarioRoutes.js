const express = require("express");
const router = express.Router();
const { getHorarios } = require("../controllers/horarioController");

router.get("/", getHorarios);

module.exports = router;
