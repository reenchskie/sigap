const tokenDashboard = localStorage.getItem("token");
let userDashboard = null;

try {
    userDashboard = JSON.parse(localStorage.getItem("user"));
} catch (error) {
    userDashboard = null;
}

if (!tokenDashboard || userDashboard?.role !== "admin") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace("login.html");
}

const daftarPengaduan = document.getElementById("daftar-pengaduan");
const inputCari = document.getElementById("cari-pengaduan");

const totalPengaduan = document.getElementById("total-pengaduan");
const pengaduanMenunggu = document.getElementById("pengaduan-menunggu");
const pengaduanDiproses = document.getElementById("pengaduan-diproses");
const pengaduanSelesai = document.getElementById("pengaduan-selesai");

const modalDetail = document.getElementById("modal-detail");
const isiDetail = document.getElementById("isi-detail");
const tombolTutupModal = document.getElementById("tutup-modal");
const tombolTutupDetail = document.getElementById("tombol-tutup-detail");

const elemenNotifikasi = document.getElementById("notifikasi");

const formTanggapan = document.getElementById("form-tanggapan");
const inputTanggapan = document.getElementById("isi-tanggapan");
const pesanTanggapan = document.getElementById("pesan-tanggapan");

let idPengaduanAktif = null;
let waktuNotifikasi;

let dataPengaduan = [];

function tampilkanNotifikasi(pesan, tipe = "berhasil") {
    clearTimeout(waktuNotifikasi);

    elemenNotifikasi.textContent = pesan;
    elemenNotifikasi.classList.remove("error", "tampil");

    if (tipe === "error") {
        elemenNotifikasi.classList.add("error");
    }

    void elemenNotifikasi.offsetWidth;

    elemenNotifikasi.classList.add("tampil");

    waktuNotifikasi = setTimeout(() => {
        elemenNotifikasi.classList.remove("tampil");
    }, 3000);
}

async function ambilPengaduan() {
    try {
        const token = localStorage.getItem("token");

        if (!token) {
            daftarPengaduan.innerHTML = `
                <tr>
                    <td colspan="5">
                        Silakan login terlebih dahulu.
                    </td>
                </tr>
            `;
            return;
        }

        const response = await fetch("/api/pengaduan", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            daftarPengaduan.innerHTML = `
                <tr>
                    <td colspan="5">
                        Akses ditolak. Silakan login kembali
                        menggunakan akun admin.
                    </td>
                </tr>
            `;
            return;
        }

        if (!response.ok) {
            throw new Error("Gagal mengambil data pengaduan.");
        }

        dataPengaduan = await response.json();

        tampilkanPengaduan(dataPengaduan);
        perbaruiStatistik(dataPengaduan);

    } catch (error) {
        console.error(error);

        daftarPengaduan.innerHTML = `
            <tr>
                <td colspan="5">
                    Terjadi kesalahan saat mengambil data.
                </td>
            </tr>
        `;
    }
}

function tampilkanPengaduan(data) {
    daftarPengaduan.innerHTML = "";

    if (data.length === 0) {
        daftarPengaduan.innerHTML = `
            <tr>
                <td colspan="5">
                    Belum ada pengaduan.
                </td>
            </tr>
        `;
        return;
    }

    data.forEach((pengaduan) => {
        const baris = document.createElement("tr");

        const kode = document.createElement("td");
        kode.textContent = pengaduan.kode_pelacakan || "-";

        const judul = document.createElement("td");
        judul.textContent = pengaduan.judul || "-";

        const tanggal = document.createElement("td");

        if (pengaduan.created_at) {
            const waktu = new Date(pengaduan.created_at);

            tanggal.textContent = Number.isNaN(waktu.getTime())
                ? "-"
                : waktu.toLocaleDateString("id-ID");
        } else {
            tanggal.textContent = "-";
        }
        
        const status = document.createElement("td");

        const nilaiStatus = (pengaduan.status || "menunggu").toLowerCase();

        const badgeStatus = document.createElement("span");
        badgeStatus.className = `badge-status badge-${nilaiStatus}`;
        badgeStatus.textContent =
            nilaiStatus.charAt(0).toUpperCase() + nilaiStatus.slice(1);

        const pilihanStatus = document.createElement("select");
        pilihanStatus.className = "pilihan-status";

        const daftarStatus = [
            { nilai: "menunggu", teks: "Menunggu" },
            { nilai: "diproses", teks: "Diproses" },
            { nilai: "selesai", teks: "Selesai" },
            { nilai: "ditolak", teks: "Ditolak" }
        ];

        daftarStatus.forEach((item) => {
            const opsi = document.createElement("option");
            opsi.value = item.nilai;
            opsi.textContent = item.teks;
            pilihanStatus.appendChild(opsi);
        });

        pilihanStatus.value = nilaiStatus;

        const tombolSimpanStatus = document.createElement("button");
        tombolSimpanStatus.textContent = "Simpan";
        tombolSimpanStatus.className = "tombol-simpan-status";

        tombolSimpanStatus.addEventListener("click", async function () {
            await ubahStatus(pengaduan.id, pilihanStatus.value);
        });

        status.append(badgeStatus, document.createElement("br"), pilihanStatus, tombolSimpanStatus);

        const aksi = document.createElement("td");

        const tombolDetail = document.createElement("button");
        tombolDetail.textContent = "Detail";
        tombolDetail.className = "tombol-detail";

        tombolDetail.addEventListener("click", function () {
            tampilkanDetail(pengaduan.id);
        });

        aksi.appendChild(tombolDetail);

        baris.append(kode, judul, tanggal, status, aksi);
        daftarPengaduan.appendChild(baris);
    });
}

async function tampilkanDetail(id) {
    idPengaduanAktif = id;

    try {
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Silakan login terlebih dahulu.");
            window.location.href = "login.html";
            return;
        }

        const response = await fetch(`/api/pengaduan/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Gagal mengambil detail pengaduan."
            );
        }

        isiDetail.replaceChildren();

        function tambahDetail(label, nilai) {
            const item = document.createElement("div");
            item.className = "detail-item";

            const labelElement = document.createElement("span");
            labelElement.className = "detail-label";
            labelElement.textContent = label;

            const nilaiElement = document.createElement("div");
            nilaiElement.className = "detail-value";
            nilaiElement.textContent = nilai || "-";

            item.append(labelElement, nilaiElement);
            isiDetail.appendChild(item);
        }

        tambahDetail("Judul Pengaduan", data.judul);
        tambahDetail("Kode Pelacakan", data.kode_pelacakan);
        tambahDetail("Nama Pelapor", data.nama_pelapor);
        tambahDetail("Email Pelapor", data.email_pelapor);
        tambahDetail("Lokasi", data.lokasi);
        tambahDetail("Status", data.status);
        tambahDetail("Isi Pengaduan", data.isi);

        modalDetail.hidden = false;

    } catch (error) {
        console.error(error);
        alert(error.message || "Terjadi kesalahan saat mengambil detail.");
    }
}

async function ubahStatus(id, statusBaru) {
    const token = localStorage.getItem("token");

    if (!token) {
        tampilkanNotifikasi("Sesi login tidak ditemukan.", "error");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`/api/pengaduan/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                status: statusBaru
            })
        });

        const hasil = await response.json();

        if (response.status === 401 || response.status === 403) {
            tampilkanNotifikasi("Sesi berakhir atau akses ditolak.", "error");
            return;
        }

        if (!response.ok) {
            throw new Error(
                hasil.message || "Gagal mengubah status pengaduan."
            );
        }

        await ambilPengaduan();

        tampilkanNotifikasi("Status pengaduan berhasil diperbarui.");

    } catch (error) {
        console.error(error);
        tampilkanNotifikasi(
            error.message || "Terjadi kesalahan saat mengubah status.",
            "error"
        );
    }
}

function tutupModalDetail() {
    modalDetail.hidden = true;
}

tombolTutupModal.addEventListener("click", tutupModalDetail);
tombolTutupDetail.addEventListener("click", tutupModalDetail);

modalDetail.addEventListener("click", function (event) {
    if (event.target === modalDetail) {
        tutupModalDetail();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modalDetail.hidden) {
        tutupModalDetail();
    }
});

function perbaruiStatistik(data) {
    totalPengaduan.textContent = data.length;

    pengaduanMenunggu.textContent = data.filter(
        (item) => item.status?.toLowerCase() === "menunggu"
    ).length;

    pengaduanDiproses.textContent = data.filter(
        (item) => item.status?.toLowerCase() === "diproses"
    ).length;

    pengaduanSelesai.textContent = data.filter(
        (item) => item.status?.toLowerCase() === "selesai"
    ).length;
}

inputCari.addEventListener("input", function () {
    const kataKunci = inputCari.value.toLowerCase().trim();

    const hasilPencarian = dataPengaduan.filter((pengaduan) => {
        const kode = (pengaduan.kode_pelacakan || "").toLowerCase();
        const judul = (pengaduan.judul || "").toLowerCase();

        return kode.includes(kataKunci) || judul.includes(kataKunci);
    });

    tampilkanPengaduan(hasilPencarian);
});

const tombolLogout = document.getElementById("tombol-logout");

tombolLogout.addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("../index.html");
});

ambilPengaduan();

formTanggapan.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!idPengaduanAktif) {
        pesanTanggapan.textContent = "Pilih pengaduan terlebih dahulu.";
        return;
    }

    const isi = inputTanggapan.value.trim();

    if (!isi) {
        pesanTanggapan.textContent = "Tanggapan wajib diisi.";
        return;
    }

    try {
        const response = await fetch(
            `/api/pengaduan/${idPengaduanAktif}/tanggapan`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${tokenDashboard}`
                },
                body: JSON.stringify({ isi })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Gagal mengirim tanggapan.");
        }

        pesanTanggapan.textContent = "Tanggapan berhasil dikirim.";
        inputTanggapan.value = "";

    } catch (error) {
        console.error("Gagal mengirim tanggapan:", error);
        pesanTanggapan.textContent = error.message;
    }
});