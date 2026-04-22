// ================= AUTH MODAL & FORMS =================
let currentForm = 'login';

function openModal() {
  document.getElementById('authModal').style.display = 'block';
}

function closeModal() {
  document.getElementById('authModal').style.display = 'none';
  document.getElementById('modalBody').innerHTML = '';
}

function showTab(formType) {
  currentForm = formType;
  showLoginForm();
  if (formType === 'signup') showSignupForm();
}

function showLoginForm() {
  document.getElementById('modalBody').innerHTML = `
    <h2>Login</h2>
    <form id="loginForm">
      <input type="email" id="loginEmail" placeholder="Email" required>
      <input type="password" id="loginPassword" placeholder="Password" required>
      <button type="submit" class="btn btn-primary" style="width:100%">Login</button>
    </form>
    <p style="text-align:center; margin-top:1rem">
      Don't have an account? <a href="#" onclick="showSignupForm()">Sign Up</a>
    </p>
  `;
  document.querySelector('#loginForm').addEventListener('submit', handleLogin);
}

function showSignupForm() {
  document.getElementById('modalBody').innerHTML = `
    <h2>Sign Up</h2>
    <form id="signupForm">
      <input type="text" id="signupName" placeholder="Full Name" required>
      <input type="email" id="signupEmail" placeholder="Email" required>
      <input type="password" id="signupPassword" placeholder="Password" required>
      <button type="submit" class="btn btn-primary" style="width:100%">Sign Up</button>
    </form>
    <p style="text-align:center; margin-top:1rem">
      Already have an account? <a href="#" onclick="showLoginForm()">Login</a>
    </p>
  `;
  document.querySelector('#signupForm').addEventListener('submit', handleSignup);
}

// ================= API HANDLERS =================
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email, password})
    });
    const data = await res.json();
    if (res.ok) {
      saveAuthData(data.token, data.user);
      closeModal();
      alert('Login successful!');
    } else {
      alert(data.error || 'Login failed');
    }
  } catch (err) {
    alert('Network error. Check if server is running.');
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;

  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name, email, password})
    });
    const data = await res.json();
    if (res.ok) {
      showLoginForm();
      alert('Account created! Please login with your email and password.');
    } else {
      alert(data.error || 'Signup failed');
    }
  } catch (err) {
    alert('Network error. Check if server is running.');
  }
}

// ================= GLOBAL AUTH HANDLER =================
function saveAuthData(token, user) {
  sessionStorage.setItem('token', token);
  sessionStorage.setItem('user', JSON.stringify(user));
  updateAuthUI(user);
  closeModal();
}

function updateAuthUI(user) {
  const authBtns = document.querySelector('.auth-btns');
  if (authBtns && user) {
    authBtns.innerHTML = `
      <span style="color: #667eea; font-weight: 500;">Hi, ${user.name || 'User'}!</span>
      <a href="dashboard.html" class="btn btn-secondary">Dashboard</a>
      <button class="btn btn-primary" onclick="logout()">Logout</button>
    `;
  }
}

function logout() {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
  sessionStorage.removeItem('pendingBooking');
  sessionStorage.removeItem('userDetails');
  const authBtns = document.querySelector('.auth-btns');
  authBtns.innerHTML = `
    <a href="#" class="btn btn-secondary" onclick="openModal(); showLoginForm()">Login</a>
    <a href="#" class="btn btn-primary" onclick="openModal(); showSignupForm()">Sign Up</a>
  `;
  alert('Logged out successfully');
}

// Check token expiry on app start
function checkTokenValid() {
  const token = sessionStorage.getItem('token');
  if (!token) return false;
  
  // Mock token bypass
  if (token.includes('valid-token') || token.includes('mock-jwt')) {
    return true;
  }
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 > Date.now();
  } catch {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    return false;
  }
}

// Close modal on outside click
window.onclick = function(event) {
  const modal = document.getElementById('authModal');
  if (event.target == modal) closeModal();
}

// Init on load
document.addEventListener('DOMContentLoaded', () => {
  if (checkTokenValid()) {
    const userStr = sessionStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      updateAuthUI(user);
    }
  }
});


