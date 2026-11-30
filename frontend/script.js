const inputFoto = document.getElementById("foto");
const pratinjauFoto = document.getElementById("pratinjau-foto");
const gambarPratinjau = document.getElementById("gambar-pratinjau");
const tombolHapusFoto = document.getElementById("hapus-foto");

const formPengaduan = document.getElementById("form-pengaduan");
const pesanPengaduan = document.getElementById("pesan-pengaduan");

let urlPratinjau = null;

// Membersihkan pratinjau foto
function bersihkanPratinjauFoto() {
    inputFoto.value = "";
    gambarPratinjau.removeAttribute("src");
    pratinjauFoto.hidden = true;

    if (urlPratinjau) {
        URL.revokeObjectURL(urlPratinjau);
        urlPratinjau = null;
    }
}

// Menampilkan pratinjau foto
inputFoto.addEventListener("change", function () {
    const file = inputFoto.files[0];

    if (urlPratinjau) {
        URL.revokeObjectURL(urlPratinjau);
        urlPratinjau = null;
    }

    if (!file) {
        bersihkanPratinjauFoto();
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Silakan pilih file gambar.");
        bersihkanPratinjauFoto();
        return;
    }

    urlPratinjau = URL.createObjectURL(file);
    gambarPratinjau.src = urlPratinjau;
    pratinjauFoto.hidden = false;
});

// Tombol hapus foto
tombolHapusFoto.addEventListener("click", function () {
    bersihkanPratinjauFoto();
});

// Mengirim pengaduan
formPengaduan.addEventListener("submit", async function (event) {
    event.preventDefault();
    
    const judul = formPengaduan
        .querySelector('[name="judul"]').value.trim();

    const isi = formPengaduan
        .querySelector('[name="isi"]').value.trim();

    const lokasi = formPengaduan
        .querySelector('[name="lokasi"]').value.trim();

    const formData = new FormData();

    formData.append("judul", judul);
    formData.append("isi", isi);
    formData.append("lokasi", lokasi);

    if (inputFoto.files[0]) {
        formData.append("foto", inputFoto.files[0]);
    }

    pesanPengaduan.textContent = "Mengirim pengaduan...";
    pesanPengaduan.style.color = "#2563eb";

    try {
        const token = localStorage.getItem("token");

        const headers = {};

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(
            "/api/pengaduan",
            {
                method: "POST",
                headers: headers,
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Gagal mengirim pengaduan."
            );
        }

        pesanPengaduan.innerHTML = `
            <div class="pesan-berhasil">
                <h3>Pengaduan Berhasil Dikirim!</h3>
                <p>Simpan kode pelacakan berikut untuk memeriksa status pengaduanmu.</p>

                <div class="kode-pelacakan">
                    <strong id="kode-pelacakan-hasil">${data.kode_pelacakan}</strong>
                    <button type="button" id="tombol-salin-kode">
                        Salin Kode
                    </button>
                </div>

                <p>Jangan sampai kode ini hilang, ya!</p>
            </div>
        `;

        pesanPengaduan.style.color = "#15803d";

        const tombolSalinKode = document.getElementById("tombol-salin-kode");
        const kodePelacakanHasil = document.getElementById("kode-pelacakan-hasil");

        tombolSalinKode.addEventListener("click", async function () {
            try {
                await navigator.clipboard.writeText(
                    kodePelacakanHasil.textContent
                );

                tombolSalinKode.textContent = "Berhasil Disalin!";
            } catch (error) {
                alert(
                    "Gagal menyalin kode. Silakan salin secara manual: " +
                    kodePelacakanHasil.textContent
                );
            }
        });

        formPengaduan.reset();
        bersihkanPratinjauFoto();

        pesanPengaduan.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {
        console.error("Gagal mengirim pengaduan:", error);

        pesanPengaduan.textContent =
            error.message ||
            "Terjadi kesalahan saat mengirim pengaduan.";

        pesanPengaduan.style.color = "#dc2626";
    }
});



const formLacak = document.getElementById("form-lacak");
const inputKode = document.getElementById("kode-pelacakan");
const pesanLacak = document.getElementById("pesan-lacak");
const hasilLacak = document.getElementById("hasil-lacak");

formLacak.addEventListener("submit", async function (event) {
    event.preventDefault();

    const kode = inputKode.value.trim().toUpperCase();

    if (!kode) {
        pesanLacak.textContent = "Masukkan kode pelacakan terlebih dahulu.";
        pesanLacak.style.color = "#dc2626";
        return;
    }

    pesanLacak.textContent = "Sedang mencari pengaduan...";
    pesanLacak.style.color = "#2563eb";

    hasilLacak.hidden = true;
    hasilLacak.replaceChildren();

    try {
        const response = await fetch(
            `http://localhost:3000/api/pengaduan/lacak/${encodeURIComponent(kode)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Pengaduan tidak ditemukan."
            );
        }

        pesanLacak.textContent = "Pengaduan berhasil ditemukan.";
        pesanLacak.style.color = "#15803d";

        const judul = document.createElement("h3");
        judul.textContent = data.judul;

        const lokasi = document.createElement("p");
        lokasi.textContent = `Lokasi: ${data.lokasi || "Tidak dicantumkan"}`;

        const status = document.createElement("p");
        status.textContent = `Status: ${data.status}`;

        const tanggal = document.createElement("p");
        tanggal.textContent =
            `Tanggal pengaduan: ${
                data.created_at
                    ? new Date(data.created_at).toLocaleString("id-ID")
                    : "Tidak tersedia"
            }`;

        const judulTanggapan = document.createElement("h4");
        judulTanggapan.textContent = "Tanggapan Petugas";

        hasilLacak.append(
            judul,
            lokasi,
            status,
            tanggal,
            judulTanggapan
        );

        if (Array.isArray(data.tanggapan) && data.tanggapan.length > 0) {
            data.tanggapan.forEach(function (item) {
                const wadah = document.createElement("div");
                wadah.className = "tracking-response";

                const isi = document.createElement("p");
                isi.textContent = item.isi;

                const petugas = document.createElement("p");
                petugas.textContent =
                    `Petugas: ${item.nama_petugas || "Petugas"}`;

                const waktu = document.createElement("small");
                waktu.textContent = item.created_at
                    ? new Date(item.created_at).toLocaleString("id-ID")
                    : "";

                wadah.append(isi, petugas, waktu);
                hasilLacak.append(wadah);
            });
        } else {
            const belumAda = document.createElement("p");
            belumAda.textContent = "Belum ada tanggapan dari petugas.";
            hasilLacak.append(belumAda);
        }

        hasilLacak.hidden = false;
    } catch (error) {
        pesanLacak.textContent = error.message ||
            "Terjadi kesalahan saat melacak pengaduan.";
        pesanLacak.style.color = "#dc2626";
    }
});

const tombolMasukNavbar = document.getElementById("tombol-masuk");
const namaPenggunaNavbar = document.getElementById("nama-pengguna-navbar");
const tombolKeluarNavbar = document.getElementById("tombol-keluar");

const tokenNavbar = localStorage.getItem("token");

let penggunaNavbar = null;

try {
    penggunaNavbar = JSON.parse(localStorage.getItem("user"));
} catch (error) {
    penggunaNavbar = null;
}

if (tokenNavbar && penggunaNavbar) {
    tombolMasukNavbar.hidden = true;
    namaPenggunaNavbar.hidden = false;
    tombolKeluarNavbar.hidden = false;

    namaPenggunaNavbar.textContent =
        penggunaNavbar.nama || penggunaNavbar.email;
}

tombolKeluarNavbar.addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.reload();
});