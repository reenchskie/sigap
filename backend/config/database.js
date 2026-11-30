const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// Membaca sertifikat dari Environment Variable jika tersedia.
// Jika tidak, gunakan file CA lokal.
const ca = process.env.DB_SSL_CA_BASE64
    ? Buffer.from(process.env.DB_SSL_CA_BASE64, "base64").toString("utf8")
    : fs.readFileSync(
        path.resolve(__dirname, "..", process.env.DB_SSL_CA),
        "utf8"
    );

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),

    ssl: {
        ca: ca
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = db;