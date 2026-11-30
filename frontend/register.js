const formRegister = document.getElementById("form-register");
const inputNama = document.getElementById("nama");
const inputEmail = document.getElementById("email");
const inputPassword = document.getElementById("password");
const inputKonfirmasi = document.getElementById("konfirmasi-password");
const pesanRegister = document.getElementById("pesan-register");

formRegister.addEventListener("submit", async function (event) {
    event.preventDefault();

    const nama = inputNama.value.trim();
    const email = inputEmail.value.trim();
    const password = inputPassword.value;
    const konfirmasiPassword = inputKonfirmasi.value;

    pesanRegister.textContent = "";
    pesanRegister.className = "form-message";

    if (password.length < 6) {
        pesanRegister.textContent = "Password minimal 6 karakter.";
        pesanRegister.classList.add("error");
        return;
    }

    if (password !== konfirmasiPassword) {
        pesanRegister.textContent = "Konfirmasi password tidak cocok.";
        pesanRegister.classList.add("error");
        return;
    }

    const tombolDaftar = formRegister.querySelector(
        'button[type="submit"]'
    );

    tombolDaftar.disabled = true;
    tombolDaftar.textContent = "Memproses...";

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nama,
                email,
                password
            })
        });

        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(
                hasil.message || "Registrasi gagal."
            );
        }

        pesanRegister.textContent =
            "Registrasi berhasil! Kamu akan diarahkan ke halaman login.";

        pesanRegister.classList.add("success");

        formRegister.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {
        pesanRegister.textContent =
            error.message || "Tidak dapat terhubung ke server.";

        pesanRegister.classList.add("error");

    } finally {
        tombolDaftar.disabled = false;
        tombolDaftar.textContent = "Daftar Sekarang";
    }
});