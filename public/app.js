// State Variables
let currentUser = null;
let authToken = null;

// DOM Elements
const panels = {
    auth: document.getElementById('auth-section'),
    admin: document.getElementById('admin-section'),
    user: document.getElementById('user-section')
};

const forms = {
    login: document.getElementById('login-form'),
    register: document.getElementById('register-form')
};

// Lifecycle initialization
document.addEventListener("DOMContentLoaded", () => {
    // Check URL for email verification redirect
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('verified') === 'true') {
        showToast('Email verified successfully! You can now login.', 'success');
        // Clean URL to avoid re-triggering on refresh
        window.history.replaceState({}, document.title, "/");
        panels.auth.classList.add('active');
        toggleAuth('login');
    } else {
        // Check local storage for existing session
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            authToken = storedToken;
            currentUser = JSON.parse(storedUser);
            loadDashboard();
        } else {
            panels.auth.classList.add('active');
            populateAuthUI();
        }
    }
});

// UI Helpers
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

function toggleAuth(type) {
    const btns = document.querySelectorAll('.toggle-btn');
    btns.forEach(btn => btn.classList.remove('active'));

    if (type === 'login') {
        btns[0].classList.add('active');
        forms.login.classList.add('active');
        forms.register.classList.remove('active');
    } else {
        btns[1].classList.add('active');
        forms.register.classList.add('active');
        forms.login.classList.remove('active');
    }
}

function switchPanel(panelId) {
    Object.values(panels).forEach(p => p.classList.remove('active'));
    panels[panelId].classList.add('active');
}

// Ensure panels are hidden at start, but HTML handles initial via auth active class
function populateAuthUI() {
    toggleAuth('login');
}

// AUTH API CALLS

// Registration
forms.register.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        name: document.getElementById('reg-name').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-password').value,
        role: document.getElementById('reg-role').value
    };

    try {
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.ok) {
            showToast('Registration successful! Please check your real email inbox to verify.', 'success');
            setTimeout(() => toggleAuth('login'), 3500);
            forms.register.reset();
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Network error occurred.', 'error');
    }
});

// Login
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value
    };

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(currentUser));

            showToast('Login successful', 'success');
            forms.login.reset();
            loadDashboard();
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Network error occurred.', 'error');
    }
});

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    authToken = null;
    switchPanel('auth');
    populateAuthUI();
}

// DASHBOARD LOGIC
function loadDashboard() {
    if (currentUser.role === 'admin') {
        document.getElementById('admin-user-name').textContent = `Hi, Admin ${currentUser.name.split(' ')[0]}`;
        switchPanel('admin');
        fetchPendingRequests();
    } else {
        document.getElementById('user-name-display').textContent = `Hi, ${currentUser.name.split(' ')[0]}`;
        document.getElementById('user-welcome').textContent = `Welcome ${currentUser.name}`;
        switchPanel('user');
    }
}

// ADMIN DASHBOARD LOGIC
async function fetchPendingRequests() {
    try {
        const res = await fetch('/api/admin/pending', {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (res.status === 401 || res.status === 403) {
            logout(); return;
        }

        const data = await res.json();
        renderPendingTable(data);
    } catch (err) {
        showToast('Error fetching pending requests', 'error');
    }
}

function renderPendingTable(users) {
    const list = document.getElementById('pending-list');
    list.innerHTML = '';

    if (users.length === 0) {
        list.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #5e6472;">No pending requests found.</td></tr>';
        return;
    }

    users.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${u.name}</strong></td>
            <td>${u.email}</td>
            <td><span style="background: var(--background); padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; color: var(--primary);">${u.role.toUpperCase()}</span></td>
            <td>
                <button class="action-btn approve-btn" onclick="handleAction('${u._id}', 'approve')">Approve</button>
                <button class="action-btn decline-btn" onclick="handleAction('${u._id}', 'decline')">Decline</button>
            </td>
        `;
        list.appendChild(tr);
    });
}

async function handleAction(userId, action) {
    const method = action === 'approve' ? 'PUT' : 'DELETE';
    try {
        const res = await fetch(`/api/admin/${action}/${userId}`, {
            method,
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        const data = await res.json();

        if (res.ok) {
            showToast(data.message, 'success');
            fetchPendingRequests(); // Refresh table
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Error executing action', 'error');
    }
}
