const db = require("../config/database");

const createTanggapan = async (req, res) => {
    try {
        const { pengaduan_id } = req.params;
        const { isi } = req.body;

        if (typeof isi !== "string" || !isi.trim()) {
            return res.status(400).json({
                message: "isi tanggapan wajib diisi"
            });
        }

        const [pengaduan] = await db.query(
            "SELECT id FROM pengaduan WHERE id = ?",
            [pengaduan_id]
        );

        if (pengaduan.length === 0) {
            return res.status(404).json({
                message: "pengaduan tidak ditemukan"
            });
        }

        const [result] = await db.query(
            `INSERT INTO tanggapan (pengaduan_id, user_id, isi)
             VALUES (?, ?, ?)`,
            [pengaduan_id, req.user.id, isi.trim()]
        );

        res.status(201).json({
            message: "tanggapan berhasil ditambahkan",
            id: result.insertId,
            pengaduan_id: Number(pengaduan_id),
            user_id: req.user.id,
            isi: isi.trim()
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "gagal menambahkan tanggapan"
        });
    }
};

const getTanggapan = async (req, res) => {
    try {
        const { pengaduan_id } = req.params;

        const [pengaduan] = await db.query(
            "SELECT id FROM pengaduan WHERE id = ?",
            [pengaduan_id]
        );

        if (pengaduan.length === 0) {
            return res.status(404).json({
                message: "pengaduan tidak ditemukan"
            });
        }

        const [rows] = await db.query(
            `SELECT
                t.id,
                t.pengaduan_id,
                t.user_id,
                u.nama AS nama_petugas,
                t.isi,
                t.created_at
             FROM tanggapan t
             LEFT JOIN users u ON t.user_id = u.id
             WHERE t.pengaduan_id = ?
             ORDER BY t.created_at ASC, t.id ASC`,
            [pengaduan_id]
        );

        res.json(rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "gagal mengambil riwayat tanggapan"
        });
    }
};

module.exports = {
    createTanggapan,
    getTanggapan
};
