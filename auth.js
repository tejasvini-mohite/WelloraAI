/* ============================================
   WelloraAI — Authentication Logic
   Server-backed Login, Register, Delete Account
   ============================================ */

const API_BASE = window.location.origin;

document.addEventListener('DOMContentLoaded', () => {

    // Check if already logged in and prevent `"undefined"` bug
    let currentUser = null;
    try {
        const stored = localStorage.getItem('wellora_user');
        if (stored && stored !== 'undefined') {
            currentUser = JSON.parse(stored);
        } else if (stored === 'undefined') {
            localStorage.removeItem('wellora_user');
        }
    } catch (e) {
        localStorage.removeItem('wellora_user');
    }

    if (currentUser) {
        window.location.href = 'chatbot.html';
        return;
    }

    // --- DOM Elements ---
    const loginWrapper = document.getElementById('loginWrapper');
    const registerWrapper = document.getElementById('registerWrapper');
    const deleteAccountWrapper = document.getElementById('deleteAccountWrapper');
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');
    const showDeleteAccount = document.getElementById('showDeleteAccount');
    const backToLogin = document.getElementById('backToLogin');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const deleteAccountForm = document.getElementById('deleteAccountForm');
    const loginError = document.getElementById('loginError');
    const registerError = document.getElementById('registerError');
    const deleteError = document.getElementById('deleteError');
    const regPassword = document.getElementById('regPassword');
    const passwordStrength = document.getElementById('passwordStrength');
    const togglePasswords = document.querySelectorAll('.toggle-password');
    const googleLogin = document.getElementById('googleLogin');
    const appleLogin = document.getElementById('appleLogin');
    const guestLoginBtn = document.getElementById('guestLoginBtn');

    function loginAsGuest() {
        if (guestLoginBtn) {
            guestLoginBtn.disabled = true;
            guestLoginBtn.innerHTML = '<span>⏳</span> Preparing your guest workspace...';
        }
        const guestUser = {
            id: 'guest_' + Math.random().toString(36).substr(2, 7),
            name: 'Guest Explorer',
            email: 'guest@wellora.ai',
            isGuest: true,
            createdAt: new Date().toISOString()
        };
        localStorage.setItem('wellora_user', JSON.stringify(guestUser));
        showAuthSuccess('Guest Access Granted 🌿', 'Welcome to WelloraAI!');
    }

    if (guestLoginBtn) {
        guestLoginBtn.addEventListener('click', loginAsGuest);
    }

    if (new URLSearchParams(window.location.search).get('guest') === '1') {
        loginAsGuest();
        return;
    }

    // --- Toggle Login / Register / Delete with animation ---
    function switchPanel(hideEl, showEl) {
        hideEl.classList.add('hidden');
        hideEl.style.animation = 'fadeOutLeft 0.3s ease';
        setTimeout(() => {
            showEl.classList.remove('hidden');
            showEl.style.animation = 'fadeInRight 0.4s ease forwards';
        }, 100);
    }

    showRegister.addEventListener('click', () => switchPanel(loginWrapper, registerWrapper));
    showLogin.addEventListener('click', () => switchPanel(registerWrapper, loginWrapper));
    showDeleteAccount.addEventListener('click', () => switchPanel(loginWrapper, deleteAccountWrapper));
    backToLogin.addEventListener('click', () => switchPanel(deleteAccountWrapper, loginWrapper));

    // --- Toggle Password Visibility ---
    togglePasswords.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = document.getElementById(btn.getAttribute('data-target'));
            if (target.type === 'password') {
                target.type = 'text';
                btn.textContent = '🙈';
            } else {
                target.type = 'password';
                btn.textContent = '👁️';
            }
        });
    });

    // --- Password Strength Meter ---
    regPassword.addEventListener('input', () => {
        const val = regPassword.value;
        let strength = 0;

        if (val.length >= 6) strength++;
        if (val.length >= 10) strength++;
        if (/[A-Z]/.test(val)) strength++;
        if (/[0-9]/.test(val)) strength++;
        if (/[^A-Za-z0-9]/.test(val)) strength++;

        passwordStrength.innerHTML = '';
        for (let i = 0; i < 4; i++) {
            const bar = document.createElement('div');
            bar.className = 'strength-bar';
            if (i < strength) {
                if (strength <= 2) bar.classList.add('weak');
                else if (strength <= 3) bar.classList.add('medium');
                else bar.classList.add('strong');
            }
            passwordStrength.appendChild(bar);
        }
    });

    // --- Register (Server-backed) ---
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('regName').value.trim();
        const age = document.getElementById('regAge').value;
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const parentName = document.getElementById('regParentName').value.trim();
        const parentPhone = document.getElementById('regParentPhone').value.trim();
        const parentEmail = document.getElementById('regParentEmail').value.trim();
        const agreeTerms = document.getElementById('agreeTerms').checked;

        // Validation
        if (!name || !email || !password) {
            showError(registerError, 'Please fill in all required fields.');
            return;
        }

        if (password.length < 6) {
            showError(registerError, 'Password must be at least 6 characters.');
            return;
        }

        if (!agreeTerms) {
            showError(registerError, 'Please agree to the Privacy Policy and Terms of Service.');
            return;
        }

        // Show loading state
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Creating Account...</span>';
        submitBtn.disabled = true;

        try {
            const response = await fetch(`${API_BASE}/api/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, age: parseInt(age), email, password, parentName, parentPhone, parentEmail })
            });

            const data = await response.json();

            if (!response.ok) {
                showError(registerError, data.error || 'Registration failed.');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }

            // Store session user
            localStorage.setItem('wellora_user', JSON.stringify(data.user));

            // Show success
            showAuthSuccess('Account Created! 🎉', `Welcome to WelloraAI, ${name}!`);
        } catch (err) {
            showError(registerError, 'Network error. Please check your connection.');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });

    // --- Login (Server-backed) ---
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            showError(loginError, 'Please enter your email and password.');
            return;
        }

        // Show loading state
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Signing In...</span>';
        submitBtn.disabled = true;

        try {
            const response = await fetch(`${API_BASE}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                showError(loginError, data.error || 'Login failed.');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }

            // Store session user
            localStorage.setItem('wellora_user', JSON.stringify(data.user));

            showAuthSuccess('Welcome Back! 👋', `Good to see you, ${data.user.name}!`);
        } catch (err) {
            showError(loginError, 'Network error. Please check your connection.');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });

    // --- Google Login (Server-backed, simulated) ---
    googleLogin.addEventListener('click', async () => {
        googleLogin.disabled = true;
        googleLogin.innerHTML = '<span>⏳</span> Connecting...';

        try {
            const response = await fetch(`${API_BASE}/api/login/google`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();

            if (!response.ok) {
                alert('Failed to sign in with Google.');
                googleLogin.disabled = false;
                googleLogin.innerHTML = '<span>🌐</span> Google';
                return;
            }

            localStorage.setItem('wellora_user', JSON.stringify(data.user));
            showAuthSuccess('Signed in with Google 🌐', 'Welcome to WelloraAI!');
        } catch (err) {
            alert('Network error.');
            googleLogin.disabled = false;
            googleLogin.innerHTML = '<span>🌐</span> Google';
        }
    });

    // --- Apple Login (Server-backed, simulated) ---
    appleLogin.addEventListener('click', async () => {
        appleLogin.disabled = true;
        appleLogin.innerHTML = '<span>⏳</span> Connecting...';

        try {
            const response = await fetch(`${API_BASE}/api/login/apple`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();

            if (!response.ok) {
                alert('Failed to sign in with Apple.');
                appleLogin.disabled = false;
                appleLogin.innerHTML = '<span>🍎</span> Apple';
                return;
            }

            localStorage.setItem('wellora_user', JSON.stringify(data.user));
            showAuthSuccess('Signed in with Apple 🍎', 'Welcome to WelloraAI!');
        } catch (err) {
            alert('Network error.');
            appleLogin.disabled = false;
            appleLogin.innerHTML = '<span>🍎</span> Apple';
        }
    });

    // --- Delete Account ---
    deleteAccountForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('deleteEmail').value.trim();
        const password = document.getElementById('deletePassword').value;

        if (!email || !password) {
            showError(deleteError, 'Please enter your email and password.');
            return;
        }

        if (!confirm('Are you absolutely sure? This will permanently delete your account and all data. This action cannot be undone.')) {
            return;
        }

        const submitBtn = deleteAccountForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Deleting...</span>';
        submitBtn.disabled = true;

        try {
            // First login to get userId
            const loginResponse = await fetch(`${API_BASE}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const loginData = await loginResponse.json();

            if (!loginResponse.ok) {
                showError(deleteError, loginData.error || 'Invalid credentials.');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }

            // Now delete account
            const deleteResponse = await fetch(`${API_BASE}/api/account/${loginData.user.id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const deleteData = await deleteResponse.json();

            if (!deleteResponse.ok) {
                showError(deleteError, deleteData.error || 'Failed to delete account.');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }

            // Clear local storage
            localStorage.removeItem('wellora_user');

            showDeleteSuccess();
        } catch (err) {
            showError(deleteError, 'Network error. Please check your connection.');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });

    // --- Utilities ---
    function showError(element, message) {
        element.textContent = message;
        element.style.display = 'block';
        element.classList.add('shake');
        setTimeout(() => {
            element.style.display = 'none';
            element.classList.remove('shake');
        }, 5000);
    }

    function showAuthSuccess(title, message) {
        const overlay = document.createElement('div');
        overlay.className = 'auth-success-overlay';
        overlay.innerHTML = `
            <div class="auth-success-card">
                <span class="success-icon">✅</span>
                <h3>${title}</h3>
                <p>${message}</p>
                <p style="font-size: 0.8rem; color: var(--text-light);">Redirecting to your AI companion...</p>
            </div>
        `;
        document.body.appendChild(overlay);

        setTimeout(() => {
            window.location.href = 'chatbot.html';
        }, 2000);
    }

    function showDeleteSuccess() {
        const overlay = document.createElement('div');
        overlay.className = 'auth-success-overlay';
        overlay.innerHTML = `
            <div class="auth-success-card">
                <span class="success-icon" style="font-size: 3rem;">🗑️</span>
                <h3>Account Deleted</h3>
                <p>Your account and all data have been permanently removed.</p>
                <p style="font-size: 0.8rem; color: var(--text-light);">We're sorry to see you go. Take care. 💚</p>
            </div>
        `;
        document.body.appendChild(overlay);

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
    }

    console.log('🔐 WelloraAI Authentication System Loaded (Server Mode)');
});
