
const formLogin = document.getElementById("form-login");
const inputEmail = document.getElementById("email");
const inputPassword = document.getElementById("password");
const pesanLogin = document.getElementById("pesan-login");
const tombolLogin = document.getElementById("tombol-login");

formLogin.addEventListener("submit", async function (event) {
    event.preventDefault();

    pesanLogin.textContent = "";
    pesanLogin.className = "pesan-login";
    tombolLogin.disabled = true;
    tombolLogin.textContent = "Memproses...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: inputEmail.value.trim(),
                password: inputPassword.value
            })
        });

        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(hasil.message || "Login gagal.");
        }

        if (hasil.user?.role !== "admin") {
            throw new Error("Akses ditolak. Akun ini bukan admin.");
        }

        if (!hasil.token) {
            throw new Error("Token login tidak ditemukan.");
        }

        localStorage.setItem("token", hasil.token);
        localStorage.setItem("user", JSON.stringify(hasil.user));

        pesanLogin.textContent = "Login berhasil. Mengalihkan ke dashboard...";
        pesanLogin.classList.add("berhasil");

        window.location.href = "dashboard.html";

    } catch (error) {
        pesanLogin.textContent = error.message || "Terjadi kesalahan saat login.";
        pesanLogin.classList.add("error");

    } finally {
        tombolLogin.disabled = false;
        tombolLogin.textContent = "Login";
    }
});
