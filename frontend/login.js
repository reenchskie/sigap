const formLogin = document.getElementById("form-login");
const inputEmail = document.getElementById("email");
const inputPassword = document.getElementById("password");
const pesanLogin = document.getElementById("pesan-login");

formLogin.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = inputEmail.value.trim();
    const password = inputPassword.value;

    pesanLogin.textContent = "";
    pesanLogin.className = "form-message";

    const tombolLogin = formLogin.querySelector(
        'button[type="submit"]'
    );

    tombolLogin.disabled = true;
    tombolLogin.textContent = "Memproses...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(
                hasil.message || "Login gagal."
            );
        }

        if (hasil.user?.role !== "masyarakat") {
            throw new Error(
                "Halaman ini khusus untuk akun masyarakat."
            );
        }

        localStorage.setItem("token", hasil.token);
        localStorage.setItem("user", JSON.stringify(hasil.user));

        pesanLogin.textContent = "Login berhasil!";
        pesanLogin.classList.add("success");

        window.location.href = "masyarakat/dashboard.html";

    } catch (error) {
        pesanLogin.textContent =
            error.message || "Tidak dapat terhubung ke server.";

        pesanLogin.classList.add("error");

    } finally {
        tombolLogin.disabled = false;
        tombolLogin.textContent = "Masuk";
    }
});