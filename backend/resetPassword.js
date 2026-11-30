const bcrypt = require("bcryptjs");
const db = require("./config/database");
const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function resetPassword() {
    try {
        const [admins] = await db.query(
            "SELECT id, nama, email FROM users WHERE role = 'admin'"
        );

        if (admins.length === 0) {
            console.log("Akun admin tidak ditemukan.");
            return;
        }

        console.log("\nDaftar akun admin:");

        admins.forEach((admin, index) => {
            console.log(`${index + 1}. ${admin.nama} (${admin.email})`);
        });

        rl.question("\nMasukkan email admin: ", (email) => {
            const admin = admins.find(
                (item) => item.email.toLowerCase() === email.trim().toLowerCase()
            );

            if (!admin) {
                console.log("Email admin tidak ditemukan.");
                rl.close();
                return;
            }

            rl.question("Masukkan password baru: ", async (password) => {
                try {
                    if (password.length < 12) {
                        console.log("Gunakan password minimal 12 karakter.");
                        return;
                    }

                    const hash = await bcrypt.hash(password, 12);

                    await db.query(
                        "UPDATE users SET password = ? WHERE id = ? AND role = 'admin'",
                        [hash, admin.id]
                    );

                    console.log("\nPassword admin berhasil direset.");
                } catch (error) {
                    console.error("Gagal mereset password:", error.message);
                } finally {
                    rl.close();
                }
            });
        });
    } catch (error) {
        console.error("Terjadi kesalahan:", error.message);
        rl.close();
    }
}

resetPassword();

rl.on("close", async () => {
    await db.end();
});
