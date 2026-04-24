const API_URL = '/api/auth';

const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');
const messageEl = document.getElementById('message');

// Toggle antara login dan register
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');

if (showRegister) {
    showRegister.addEventListener('click', (e) => {
        e.preventDefault();
        loginSection.style.display = 'none';
        registerSection.style.display = 'block';
        messageEl.textContent = '';
    });
}

if (showLogin) {
    showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        registerSection.style.display = 'none';
        loginSection.style.display = 'block';
        messageEl.textContent = '';
    });
}

// Login Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        messageEl.textContent = '';

        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await res.json();

            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = 'dashboard.html';
            } else {
                messageEl.textContent = data.message || 'Login gagal';
            }
        } catch (err) {
            messageEl.textContent = 'Terjadi kesalahan koneksi';
        }
    });
}

// Register Handler
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        messageEl.textContent = '';

        const username = document.getElementById('regUsername').value;
        const password = document.getElementById('regPassword').value;
        const role = document.getElementById('regRole').value;

        try {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, role }),
            });

            const data = await res.json();

            if (data.success) {
                messageEl.style.color = 'var(--primary)';
                messageEl.textContent = 'Registrasi berhasil! Silakan login.';
                // Tampilkan form login setelah 1 detik
                setTimeout(() => {
                    registerSection.style.display = 'none';
                    loginSection.style.display = 'block';
                    messageEl.textContent = '';
                    messageEl.style.color = 'var(--danger)';
                }, 1500);
            } else {
                messageEl.textContent = data.message || 'Registrasi gagal';
            }
        } catch (err) {
            messageEl.textContent = 'Terjadi kesalahan koneksi';
        }
    });
}

