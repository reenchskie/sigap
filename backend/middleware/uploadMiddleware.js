const multer = require("multer");

const storage = multer.memoryStorage();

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