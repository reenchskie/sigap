
const express = require("express");
const router = express.Router();

const {
    createTanggapan,
    getTanggapan
} = require("../controllers/tanggapanController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.get(
    "/:pengaduan_id",
    authMiddleware,
    getTanggapan
);

router.post(
    "/:pengaduan_id",
    authMiddleware,
    roleMiddleware("petugas", "admin"),
    createTanggapan
);

module.exports = router;
