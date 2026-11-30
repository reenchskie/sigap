
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/pengaduan/");
    },

    filename: function (req, file, cb) {
        const namaUnik = Date.now() + "-" + Math.round(Math.random() * 1E9);
        const ekstensi = path.extname(file.originalname).toLowerCase();

        cb(null, namaUnik + ekstensi);
    }
});

const fileFilter = (req, file, cb) => {
    const tipeDiizinkan = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (tipeDiizinkan.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Format foto harus JPG, PNG, atau WEBP."));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024
    }
});

module.exports = upload;