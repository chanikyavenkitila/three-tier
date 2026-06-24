/* ─────────────────────────────────────────────
   app.js  —  UserBase frontend logic
   API base URL: change if your Spring Boot runs
   on a different host/port.
───────────────────────────────────────────── */

const API_BASE = 'http://localhost:8080/api/users';

let allUsers   = [];   // cache for search/filter
let pendingDeleteId = null;

/* ══════════════════════════════════════════
   TAB SWITCHING
══════════════════════════════════════════ */
function showTab(tab) {
    document.getElementById('tab-add').classList.toggle('hidden', tab !== 'add');
    document.getElementById('tab-view').classList.toggle('hidden', tab !== 'view');

    document.getElementById('btn-add').classList.toggle('active', tab === 'add');
    document.getElementById('btn-view').classList.toggle('active', tab === 'view');

    if (tab === 'view') loadUsers();
}

/* ══════════════════════════════════════════
   ADD USER
══════════════════════════════════════════ */
function submitUser() {
    clearErrors();

    const name     = document.getElementById('name').value.trim();
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const address  = document.getElementById('address').value.trim();

    if (!validate(name, email, password, address)) return;

    setLoading(true);

    const payload = { name, email, password, address };

    fetch(API_BASE, {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        setLoading(false);
        if (data.success) {
            showAlert('form-alert', 'success', `✓ User "${name}" added successfully!`);
            clearForm();
        } else {
            showAlert('form-alert', 'error', '✗ ' + data.message);
        }
    })
    .catch(err => {
        setLoading(false);
        showAlert('form-alert', 'error', '✗ Could not connect to server. Make sure Spring Boot is running on port 8080.');
        console.error(err);
    });
}

/* ── Client-side validation ── */
function validate(name, email, password, address) {
    let valid = true;

    if (!name || name.length < 2) {
        showError('err-name', 'Name must be at least 2 characters.');
        document.getElementById('name').classList.add('invalid');
        valid = false;
    }

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRe.test(email)) {
        showError('err-email', 'Enter a valid email address.');
        document.getElementById('email').classList.add('invalid');
        valid = false;
    }

    if (!password || password.length < 6) {
        showError('err-password', 'Password must be at least 6 characters.');
        document.getElementById('password').classList.add('invalid');
        valid = false;
    }

    if (!address) {
        showError('err-address', 'Address is required.');
        document.getElementById('address').classList.add('invalid');
        valid = false;
    }

    return valid;
}

function showError(id, msg) {
    document.getElementById(id).textContent = msg;
}

function clearErrors() {
    ['err-name','err-email','err-password','err-address'].forEach(id => {
        document.getElementById(id).textContent = '';
    });
    ['name','email','password','address'].forEach(id => {
        document.getElementById(id).classList.remove('invalid');
    });
    hideAlert('form-alert');
}

function clearForm() {
    ['name','email','password','address'].forEach(id => {
        const el = document.getElementById(id);
        el.value = '';
        el.classList.remove('invalid');
    });
    clearErrors();
}

function setLoading(on) {
    const btn    = document.getElementById('submit-btn');
    const text   = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.btn-loader');
    btn.disabled = on;
    text.textContent = on ? 'Saving…' : 'Add User';
    loader.classList.toggle('hidden', !on);
}

function togglePassword() {
    const input = document.getElementById('password');
    input.type = (input.type === 'password') ? 'text' : 'password';
}

/* ══════════════════════════════════════════
   VIEW USERS
══════════════════════════════════════════ */
function loadUsers() {
    const tbody = document.getElementById('users-tbody');
    tbody.innerHTML = `<tr><td colspan="5" class="empty-cell"><div class="empty-state"><span class="empty-icon">⟳</span><p>Loading…</p></div></td></tr>`;

    hideAlert('view-alert');

    fetch(API_BASE)
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            allUsers = data.users || [];
            updateStats(allUsers.length, allUsers.length);
            renderTable(allUsers);
        } else {
            showAlert('view-alert', 'error', '✗ ' + data.message);
        }
    })
    .catch(err => {
        showAlert('view-alert', 'error', '✗ Could not connect to server. Make sure Spring Boot is running.');
        tbody.innerHTML = `<tr><td colspan="5" class="empty-cell"><div class="empty-state"><span class="empty-icon">⬡</span><p>No data available.</p></div></td></tr>`;
        console.error(err);
    });
}

function renderTable(users) {
    const tbody = document.getElementById('users-tbody');

    if (!users || users.length === 0) {
        tbody.innerHTML = `
            <tr id="empty-row">
                <td colspan="5" class="empty-cell">
                    <div class="empty-state">
                        <span class="empty-icon">⬡</span>
                        <p>No users found.</p>
                    </div>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = users.map((user, index) => `
        <tr>
            <td><span class="row-num">${index + 1}</span></td>
            <td>
                <div class="avatar">
                    <div class="avatar-dot">${user.name.charAt(0).toUpperCase()}</div>
                    <span>${escapeHtml(user.name)}</span>
                </div>
            </td>
            <td>${escapeHtml(user.email)}</td>
            <td>${escapeHtml(user.address)}</td>
            <td>
                <button class="btn btn-danger btn-sm"
                        onclick="confirmDelete(${user.id}, '${escapeHtml(user.name)}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

/* ── Search / Filter ── */
function filterUsers() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const filtered = allUsers.filter(u =>
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query)
    );
    updateStats(allUsers.length, filtered.length);
    renderTable(filtered);
}

function updateStats(total, shown) {
    document.getElementById('total-count').textContent = total;
    document.getElementById('shown-count').textContent = shown;
}

/* ══════════════════════════════════════════
   DELETE USER
══════════════════════════════════════════ */
function confirmDelete(id, name) {
    pendingDeleteId = id;
    document.getElementById('modal-msg').textContent =
        `Are you sure you want to delete "${name}"? This cannot be undone.`;
    document.getElementById('modal-overlay').classList.remove('hidden');

    document.getElementById('modal-confirm-btn').onclick = () => deleteUser(id);
}

function closeModal() {
    pendingDeleteId = null;
    document.getElementById('modal-overlay').classList.add('hidden');
}

function deleteUser(id) {
    closeModal();

    fetch(`${API_BASE}/${id}`, { method: 'DELETE' })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showAlert('view-alert', 'success', '✓ User deleted successfully.');
            loadUsers();
        } else {
            showAlert('view-alert', 'error', '✗ ' + data.message);
        }
    })
    .catch(err => {
        showAlert('view-alert', 'error', '✗ Could not connect to server.');
        console.error(err);
    });
}

/* ══════════════════════════════════════════
   ALERT HELPERS
══════════════════════════════════════════ */
function showAlert(id, type, msg) {
    const el = document.getElementById(id);
    el.textContent = msg;
    el.className = `alert alert-${type}`;
    el.classList.remove('hidden');

    // Auto-hide success alerts after 4 s
    if (type === 'success') {
        setTimeout(() => hideAlert(id), 4000);
    }
}

function hideAlert(id) {
    const el = document.getElementById(id);
    el.classList.add('hidden');
    el.className = 'alert hidden';
}

/* ══════════════════════════════════════════
   UTILITY
══════════════════════════════════════════ */
function escapeHtml(str) {
    return String(str)
        .replace(/&/g,  '&amp;')
        .replace(/</g,  '&lt;')
        .replace(/>/g,  '&gt;')
        .replace(/"/g,  '&quot;')
        .replace(/'/g,  '&#039;');
}

/* Close modal on overlay click */
document.getElementById('modal-overlay').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});
