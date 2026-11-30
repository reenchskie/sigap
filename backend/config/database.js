const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),

    // Mengaktifkan koneksi TLS
    ssl: {
        minVersion: "TLSv1.2",
        ca: fs.readFileSync(
            path.resolve(__dirname, "..", process.env.DB_SSL_CA)
        )
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = db;