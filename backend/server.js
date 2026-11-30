require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const db = require("./config/database");
const pengaduanRoutes = require("./routes/pengaduan");
const authRouter = require("./routes/auth");
const authMiddleware = require("./middleware/authMiddleware");
const roleMiddleware = require("./middleware/roleMiddleware");
const tanggapanRoutes = require("./routes/tanggapan");

const app = express();

// Konfigurasi frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// Konfigurasi middleware
app.use(cors());
app.use(express.json());

// Konfigurasi folder upload
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// Routes
app.use("/api/tanggapan", tanggapanRoutes);
app.use("/api/auth", authRouter);
app.use("/api/pengaduan", pengaduanRoutes);

// Halaman utama
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Test koneksi database
app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS hasil");

        res.json({
            message: "database berhasil terhubung",
            data: rows
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "database gagal terhubung"
        });
    }
});

// Verifikasi profil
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

// Test akses admin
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

// Menjalankan server
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server berjalan di port ${PORT}`);
});