const token = localStorage.getItem("token");

let pengguna = null;

try {
    pengguna = JSON.parse(localStorage.getItem("user"));
} catch (error) {
    pengguna = null;
}

if (!token || pengguna?.role !== "masyarakat") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace("../login.html");
} else {
    const namaPengguna = document.getElementById("nama-pengguna");
    const namaSapaan = document.getElementById("nama-sapaan");
    const daftarPengaduan = document.getElementById("daftar-pengaduan");
    const pesanDashboard = document.getElementById("pesan-dashboard");
    const tombolLogout = document.getElementById("tombol-logout");

    namaPengguna.textContent = pengguna.nama;
    namaSapaan.textContent = pengguna.nama;

    async function ambilPengaduan() {
        try {
            const response = await fetch("/api/pengaduan", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const hasil = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    window.location.replace("../login.html");
                    return;
                }

                throw new Error(
                    hasil.message || "Gagal mengambil pengaduan."
                );
            }

            const data = Array.isArray(hasil)
                ? hasil
                : hasil.data;

            if (!Array.isArray(data)) {
                throw new Error("Format data pengaduan tidak sesuai.");
            }

            tampilkanPengaduan(data);

        } catch (error) {
            daftarPengaduan.innerHTML = "";

            pesanDashboard.textContent =
                error.message || "Tidak dapat terhubung ke server.";
        }
    }

    function tampilkanPengaduan(data) {
        daftarPengaduan.innerHTML = "";
        pesanDashboard.textContent = "";

        if (data.length === 0) {
            daftarPengaduan.innerHTML =
                '<p class="empty">Kamu belum memiliki pengaduan.</p>';
            return;
        }

        data.forEach(function (pengaduan) {
            const kartu = document.createElement("article");
            kartu.className = "report-card";

            const judul = document.createElement("h3");
            judul.textContent = pengaduan.judul || "Tanpa judul";

            const lokasi = document.createElement("p");
            lokasi.textContent =
                `Lokasi: ${pengaduan.lokasi || "Tidak dicantumkan"}`;

            const tanggal = document.createElement("p");
            tanggal.textContent =
                `Tanggal: ${pengaduan.created_at
                    ? new Date(pengaduan.created_at).toLocaleDateString("id-ID")
                    : "-"}`;

            const status = document.createElement("span");
            status.className = "status";
            status.textContent = pengaduan.status || "menunggu";

            kartu.append(judul, lokasi, tanggal, status);
            const tombolDetail = document.createElement("button");

            tombolDetail.type = "button";
            tombolDetail.className = "btn-detail";
            tombolDetail.textContent = "Lihat Detail";

            tombolDetail.addEventListener("click", function () {
                window.location.href = `detail.html?id=${pengaduan.id}`;
            });

            kartu.appendChild(tombolDetail);

            daftarPengaduan.appendChild(kartu);
        });
    }

    tombolLogout.addEventListener("click", function () {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.replace("../login.html");
    });

    ambilPengaduan();
}