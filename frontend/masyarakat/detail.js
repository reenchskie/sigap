// ================================
// DETAIL PENGADUAN SIGAP
// ================================

const token = localStorage.getItem("token");

let pengguna = null;

try {
    pengguna = JSON.parse(localStorage.getItem("user"));
} catch (error) {
    pengguna = null;
}

// Periksa login masyarakat
if (!token || pengguna?.role !== "masyarakat") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("../login.html");
} else {
    const parameter = new URLSearchParams(window.location.search);
    const idPengaduan = parameter.get("id");

    const pesanDetail = document.getElementById("pesan-detail");
    const kontenDetail = document.getElementById("konten-detail");

    const detailJudul = document.getElementById("detail-judul");
    const detailStatus = document.getElementById("detail-status");
    const detailKode = document.getElementById("detail-kode");
    const detailTanggal = document.getElementById("detail-tanggal");
    const detailLokasi = document.getElementById("detail-lokasi");
    const detailIsi = document.getElementById("detail-isi");

    const bagianFoto = document.getElementById("bagian-foto");
    const detailFoto = document.getElementById("detail-foto");

    async function ambilDetailPengaduan() {
        if (!idPengaduan || !/^\d+$/.test(idPengaduan)) {
            pesanDetail.textContent = "ID pengaduan tidak valid.";
            return;
        }

        try {
            const response = await fetch(
                `/api/pengaduan/${encodeURIComponent(idPengaduan)}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const hasil = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.replace("../login.html");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    hasil.message || "Gagal mengambil detail pengaduan."
                );
            }

            tampilkanDetailPengaduan(hasil);
        } catch (error) {
            pesanDetail.textContent =
                error.message || "Tidak dapat terhubung ke server.";
        }
    }

    function tampilkanDetailPengaduan(pengaduan) {
        detailJudul.textContent = pengaduan.judul || "Tanpa judul";
        detailStatus.textContent = pengaduan.status || "menunggu";
        detailStatus.className =
            `status status-${pengaduan.status || "menunggu"}`;

        detailKode.textContent =
            pengaduan.kode_pengaduan ||
            pengaduan.kode ||
            pengaduan.id ||
            "-";

        detailTanggal.textContent = pengaduan.created_at
            ? new Date(pengaduan.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric"
            })
            : "-";

        detailLokasi.textContent =
            pengaduan.lokasi || "Tidak dicantumkan";

        detailIsi.textContent =
            pengaduan.isi || pengaduan.isi_pengaduan || "-";

        if (pengaduan.foto) {
            detailFoto.src = pengaduan.foto.startsWith("http")
                ? pengaduan.foto
                : `/uploads/${pengaduan.foto}`;

            detailFoto.onerror = function () {
                bagianFoto.hidden = true;
            };

            bagianFoto.hidden = false;
        } else {
            bagianFoto.hidden = true;
            detailFoto.removeAttribute("src");
        }

        pesanDetail.textContent = "";
        kontenDetail.hidden = false;
    }

    ambilDetailPengaduan();
}