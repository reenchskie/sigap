require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const db = require("./config/database");

const pengaduanRoutes = require("./routes/pengaduan");
const authRouter = require("./routes/auth");
const tanggapanRoutes = require("./routes/tanggapan");

const authMiddleware = require("./middleware/authMiddleware");
const roleMiddleware = require("./middleware/roleMiddleware");

const app = express();

// ===================================
// KONFIGURASI FRONTEND
// ===================================

const frontendPath = path.join(__dirname, "../frontend");

// Menampilkan file HTML, CSS, JavaScript, dan gambar frontend
app.use(express.static(frontendPath));

// Menampilkan foto yang tersimpan di folder uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ===================================
// MIDDLEWARE
// ===================================

app.use(cors());
app.use(express.json());

// ===================================
// HALAMAN UTAMA
// ===================================

app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

// ===================================
// STATUS API
// ===================================

app.get("/api/status", (req, res) => {
    res.json({
        message: "API Sigap berhasil berjalan!"
    });
});

// ===================================
// ROUTES
// ===================================

app.use("/api/tanggapan", tanggapanRoutes);
app.use("/api/auth", authRouter);
app.use("/api/pengaduan", pengaduanRoutes);

// ===================================
// TEST KONEKSI DATABASE
// ===================================

app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS hasil");

        res.json({
            message: "database berhasil terhubung",
            data: rows
        });
    } catch (error) {
        console.error("Database error:", error);

        res.status(500).json({
            message: "database gagal terhubung"
        });
    }
});

// ===================================
// VERIFIKASI PROFIL PENGGUNA
// ===================================

app.get(
    "/api/auth/profile",
    authMiddleware,
    (req, res) => {
        res.json({
            message: "token berhasil diverifikasi!",
            user: req.user
        });
    }
);

// ===================================
// TEST AKSES ADMIN
// ===================================

app.get(
    "/api/test-admin",
    authMiddleware,
    roleMiddleware("admin"),
    (req, res) => {
        res.json({
            message: "akses admin berhasil",
            user: req.user
        });
    }
);

// ===================================
// MENJALANKAN SERVER
// ===================================

// Digunakan ketika dijalankan secara lokal.
// Pada Vercel, aplikasi diekspor sebagai module.

if (require.main === module) {
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server berjalan di port ${PORT}`);
    });
}

module.exports = app;