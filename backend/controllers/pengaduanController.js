const cloudinary = require("../config/cloudinary");

const uploadFoto = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "sigap/pengaduan",
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result.secure_url);
            }
        );

        stream.end(buffer);
    });
};

const db = require("../config/database");

const buatKodePelacakan = () => {
    const karakter = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let kode = "ADU-";

    for (let i = 0; i < 10; i++) {
        kode += karakter.charAt(
            Math.floor(Math.random() * karakter.length)
        );
    }

    return kode;
};

const getPengaduan = async (req, res) => {
    try {
        let query;
        let params = [];

        if (req.user.role === "admin" || req.user.role === "petugas") {
            query = `
                SELECT
                    p.id,
                    p.user_id,
                    p.judul,
                    p.isi,
                    p.lokasi,
                    p.status,
                    p.kode_pelacakan,
                    p.created_at,
                    u.nama AS nama_pelapor,
                    u.email AS email_pelapor
                FROM pengaduan p
                LEFT JOIN users u ON p.user_id = u.id
                ORDER BY p.created_at DESC
            `;
        } else {
            query = `
                SELECT
                    p.id,
                    p.user_id,
                    p.judul,
                    p.isi,
                    p.lokasi,
                    p.status,
                    p.kode_pelacakan,
                    p.created_at,
                    u.nama AS nama_pelapor,
                    u.email AS email_pelapor
                FROM pengaduan p
                LEFT JOIN users u ON p.user_id = u.id
                WHERE p.user_id = ?
                ORDER BY p.created_at DESC
            `;

            params = [req.user.id];
        }

        const [rows] = await db.query(query, params);

        res.json(rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "gagal mengambil data pengaduan"
        });
    }
};

const getPengaduanById = async (req, res) => {
    try {
        const { id } = req.params;

        let query;
        let params;

        if (
            req.user.role === "admin" ||
            req.user.role === "petugas"
        ) {
            query = `
                SELECT *
                FROM pengaduan
                WHERE id = ?
            `;
            params = [id];
        } else {
            query = `
                SELECT *
                FROM pengaduan
                WHERE id = ? AND user_id = ?
            `;
            params = [id, req.user.id];
        }

        const [rows] = await db.query(query, params);

        if (rows.length === 0) {
            return res.status(404).json({
                message: "pengaduan tidak ditemukan"
            });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "gagal mengambil data pengaduan"
        });
    }
};

const createPengaduan = async (req, res) => {
    try {
        const { judul, isi, lokasi } = req.body;
        const foto = req.file
            ? await uploadFoto(req.file.buffer)
            : null;

        if (
            typeof judul !== "string" ||
            !judul.trim() ||
            typeof isi !== "string" ||
            !isi.trim()
        ) {
            return res.status(400).json({
                message: "judul dan isi pengaduan wajib diisi"
            });
        }

        const user_id = req.user ? req.user.id : null;
        const kode_pelacakan = buatKodePelacakan();

        const [result] = await db.query(
            `INSERT INTO pengaduan
                (user_id, judul, isi, lokasi, foto, kode_pelacakan)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                judul.trim(),
                isi.trim(),
                typeof lokasi === "string" && lokasi.trim()
                    ? lokasi.trim()
                    : null,
                foto,
                kode_pelacakan
            ]
        );

        res.status(201).json({
            message: "pengaduan berhasil dibuat",
            id: result.insertId,
            kode_pelacakan
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "gagal membuat pengaduan"
        });
    }
};

const updatePengaduan = async (req, res) => {
    try {
        const { id } = req.params;
        const { judul, isi, lokasi, status } = req.body;

        const statusValid = [
            "menunggu",
            "diproses",
            "selesai",
            "ditolak"
        ];
        
        if (req.user.role === "admin" && status !== undefined) {
            if (!statusValid.includes(status)) {
                return res.status(400).json({
                    message: "status pengaduan tidak valid"
                });
            }

            const [result] = await db.query(
                "UPDATE pengaduan SET status = ? WHERE id = ?",
                [status, id]
            );

            if (result.affectedRows === 0) {
                const [rows] = await db.query(
                    "SELECT id FROM pengaduan WHERE id = ?",
                    [id]
                );

                if (rows.length === 0) {
                    return res.status(404).json({
                        message: "pengaduan tidak ditemukan"
                    });
                }
            }

            return res.json({
                message: "status pengaduan berhasil diperbarui"
            });
        }

        if (req.user.role === "petugas") {
            if (
                !status ||
                !statusValid.includes(status) ||
                judul !== undefined ||
                isi !== undefined ||
                lokasi !== undefined
            ) {
                return res.status(400).json({
                    message: "petugas hanya boleh mengubah status pengaduan"
                });
            }

            const [result] = await db.query(
                "UPDATE pengaduan SET status = ? WHERE id = ?",
                [status, id]
            );

            if (result.affectedRows === 0) {
                const [rows] = await db.query(
                    "SELECT id FROM pengaduan WHERE id = ?",
                    [id]
                );

                if (rows.length === 0) {
                    return res.status(404).json({
                        message: "pengaduan tidak ditemukan"
                    });
                }
            }

            return res.json({
                message: "status pengaduan berhasil diperbarui"
            });
        }
                
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Akses ditolak. Kamu tidak memiliki izin."
            });
        }

        if (!judul || !isi) {
            return res.status(400).json({
                message: "judul dan isi pengaduan wajib diisi"
            });
        }

        if (status && !statusValid.includes(status)) {
            return res.status(400).json({
                message: "status pengaduan tidak valid"
            });
        }

        const [result] = await db.query(
            `UPDATE pengaduan
             SET judul = ?, isi = ?, lokasi = ?, status = ?
             WHERE id = ?`,
            [judul, isi, lokasi || null, status || "menunggu", id]
        );

        if (result.affectedRows === 0) {
            const [rows] = await db.query(
                "SELECT id FROM pengaduan WHERE id = ?",
                [id]
            );

            if (rows.length === 0) {
                return res.status(404).json({
                    message: "pengaduan tidak ditemukan"
                });
            }
        }

        res.json({
            message: "pengaduan berhasil diperbarui"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "gagal memperbarui pengaduan"
        });
    }
};

const deletePengaduan = async (req, res) => {
    try {
        const { id } =  req.params;

        const [result] = await db.query (
            "DELETE FROM pengaduan WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json ({
                message: "pengaduan tidak ditemukan"
            });
        }

        res.json ({
            message: "pengaduan berhasil dihapus"
        });
    } catch (error) {
        console.error(error);
        
        res.status(500).json ({
            message: "gagal menghapus pengaduan"
        });
    }
};

const lacakPengaduan = async (req, res) => {
    try {
        const { kode } = req.params;

        if (!kode) {
            return res.status(400).json({
                message: "kode pelacakan wajib diisi"
            });
        }

        const [rows] = await db.query(
            `SELECT id, judul, lokasi, status, created_at
             FROM pengaduan
             WHERE kode_pelacakan = ?`,
            [kode]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "pengaduan tidak ditemukan"
            });
        }

        const pengaduan = rows[0];

        const [tanggapan] = await db.query(
            `SELECT
                t.isi,
                t.created_at,
                u.nama AS nama_petugas
             FROM tanggapan t
             LEFT JOIN users u ON t.user_id = u.id
             WHERE t.pengaduan_id = ?
             ORDER BY t.created_at ASC, t.id ASC`,
            [pengaduan.id]
        );

        res.json({
            judul: pengaduan.judul,
            lokasi: pengaduan.lokasi,
            status: pengaduan.status,
            created_at: pengaduan.created_at,
            tanggapan: tanggapan
        });

    } catch (error) {
        console.error("Gagal melacak pengaduan:", error);

        res.status(500).json({
            message: "terjadi kesalahan pada server"
        });
    }
};

const buatTanggapan = async (req, res) => {
    try {
        const { id } = req.params;
        const { isi } = req.body;

        if (typeof isi !== "string" || !isi.trim()) {
            return res.status(400).json({
                message: "Tanggapan wajib diisi."
            });
        }

        const [pengaduan] = await db.query(
            "SELECT id FROM pengaduan WHERE id = ?",
            [id]
        );

        if (pengaduan.length === 0) {
            return res.status(404).json({
                message: "Pengaduan tidak ditemukan."
            });
        }

        await db.query(
            `INSERT INTO tanggapan (pengaduan_id, user_id, isi)
             VALUES (?, ?, ?)`,
            [id, req.user.id, isi.trim()]
        );

        res.status(201).json({
            message: "Tanggapan berhasil disimpan."
        });
    } catch (error) {
        console.error("Gagal menyimpan tanggapan:", error);

        res.status(500).json({
            message: "Gagal menyimpan tanggapan."
        });
    }
};

module.exports = {
    getPengaduan,
    getPengaduanById,
    createPengaduan,
    updatePengaduan,
    deletePengaduan,
    lacakPengaduan,
    buatTanggapan
};