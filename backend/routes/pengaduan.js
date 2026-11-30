const express = require("express");
const router = express.Router();

const {
    getPengaduan,
    getPengaduanById,
    createPengaduan,
    updatePengaduan,
    deletePengaduan,
    lacakPengaduan,
    buatTanggapan
} = require("../controllers/pengaduanController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware")

router.get("/", authMiddleware, getPengaduan);

router.get("/lacak/:kode", lacakPengaduan);

router.get("/:id", authMiddleware, getPengaduanById);

router.post("/", (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization) {
        return next();
    }

    return authMiddleware(req, res, next);
}, upload.single("foto"), createPengaduan);

router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "petugas"),
    updatePengaduan
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deletePengaduan
);

router.post(
    "/:id/tanggapan",
    authMiddleware,
    roleMiddleware("admin"),
    buatTanggapan
);

module.exports = router;