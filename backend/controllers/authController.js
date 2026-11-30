const db = require("../config/database");
const bcrypt = require("bcryptjs");
const jwt =  require("jsonwebtoken");

//registrasi
const register = async (req, res) => {
    try {
        const { nama, email, password } = req.body;

        // validasi input
        if (!nama || !email || !password) {
            return res.status(400).json ({
                message: "nama, email, dan password wajib diisi"
            });
        }

        if (password.length < 6) {
            return res.status(400).json ({
                message: "password minimal 6 karakter"
            });
        }

        // periksa email apakah sudah terdaftar
        const [users] = await db. query (
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (users.length > 0) {
            return res.status(409).json ({
                message: "email sudah terdaftar"
            });
        }

        // hash password sebelum disimpan
        const hashedPassword = await bcrypt.hash(password, 10);

        // simpan pengguna baru dengan role masyarakat
        const [result] = await db.query (
            `INSERT INTO users (nama, email, password, role)
            VALUES (?, ?, ?, 'masyarakat')`,
            [nama, email, hashedPassword]
        );

        return res.status(201).json ({
            message: "registrasi berhasil",
            user: {
                id: result.insertId,
                nama,
                email,
                role: "masyarakat"
            }
        });
    } catch (error) {
        console.error("error registrasi:", error);
        
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json ({
                message: "email sudah terdaftar"
            });
        }

        return res.status(500).json ({
            message: "terjadi kesalahan pada server"
        });
    }
};

// login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json ({
                message: "email dan password wajib disi"
            });
        }

        // cari paengguna baerdasarkan email
        const [users] = await db.query (
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json ({
                message: "email atau password salah"
            });
        }
        const user = users[0];

        // bandingkan password dengan hash di database
        const passwordCocok = await bcrypt.compare (
            password,
            user.password
        );

        if (!passwordCocok) {
            return res.status(401).json ({
                message: "email atau password salah"
            });
        }

        // pastikan JWT_SECRET tersedia
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET belum diatur di file .env");
            
            return res.status(500).json ({
                message: "konfigurasi server belum lengkap"
            });
        }

        // buat token login
        const token = jwt.sign (
            {
            id: user.id,
            role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "12h"
            }
        );

        return res.json ({
            message: "login berhsil",
            token,
            user: {
                id: user.id,
                nama: user.nama,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("error login", error);
        
        return res.status(500).json ({
            message: "terjadi kesalahan pada server"
        });
    }
};

module.exports = {
    register,
    login
};