/* =========================================================
   ANTIGRAVITY VEHICLE RENTAL MANAGEMENT SYSTEM
   AUTHENTICATION & USER SESSION SYSTEM
   ========================================================= */

const Auth = {
  getToken() {
    return localStorage.getItem('ag_token');
  },

  getUser() {
    const userStr = localStorage.getItem('ag_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  setUser(user, token) {
    if (token) localStorage.setItem('ag_token', token);
    if (user) localStorage.setItem('ag_user', JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem('ag_token');
    localStorage.removeItem('ag_user');
    Toast.success('Logged out successfully');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 800);
  },

  isLoggedIn() {
    return !!this.getToken();
  },

  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  },

  updateNavUI() {
    const navActions = document.querySelector('.nav-actions');
    if (!navActions) return;

    const user = this.getUser();
    const existingUserNav = document.getElementById('user-nav-box');
    if (existingUserNav) existingUserNav.remove();

    if (this.isLoggedIn() && user) {
      const userBox = document.createElement('div');
      userBox.id = 'user-nav-box';
      userBox.style.display = 'flex';
      userBox.style.alignItems = 'center';

      userBox.innerHTML = `
        <div class="profile-dropdown-container" id="profile-dropdown-container">
          <button type="button" class="profile-dropdown-toggle" id="profile-dropdown-btn" aria-haspopup="true" aria-expanded="false">
            <div class="profile-avatar">
              <i class="fas fa-user"></i>
            </div>
            <span class="profile-name">Hi ${user.name ? user.name.split(' ')[0] : 'User'}</span>
            <i class="fas fa-chevron-down profile-chevron"></i>
          </button>
          
          <div class="profile-dropdown-menu" id="profile-dropdown-menu">
            <div class="dropdown-header">
              <div class="user-name">${user.name || 'User'}</div>
              <div class="user-email">${user.email || ''}</div>
              <span class="badge-role">${user.role === 'admin' ? 'Administrator' : 'Customer Account'}</span>
            </div>
            <div class="dropdown-divider"></div>
            
            <a href="profile.html" class="dropdown-item">
              <i class="fas fa-user-circle"></i> My Profile
            </a>
            <a href="booking-history.html" class="dropdown-item">
              <i class="fas fa-history"></i> My Bookings
            </a>
            ${this.isAdmin() ? `
            <a href="admin.html" class="dropdown-item admin-item">
              <i class="fas fa-chart-line"></i> Admin Dashboard
            </a>
            ` : ''}
            
            <div class="dropdown-divider"></div>
            <button type="button" class="dropdown-item logout-item" id="nav-logout-btn">
              <i class="fas fa-sign-out-alt"></i> Logout
            </button>
          </div>
        </div>
      `;

      navActions.prepend(userBox);

      // Hide plain login/register buttons if present
      const plainAuthBtns = navActions.querySelectorAll('.auth-guest-btn');
      plainAuthBtns.forEach(btn => btn.style.display = 'none');

      // Dropdown toggle handler
      const dropdownContainer = document.getElementById('profile-dropdown-container');
      const dropdownBtn = document.getElementById('profile-dropdown-btn');

      if (dropdownBtn && dropdownContainer) {
        dropdownBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          dropdownContainer.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
          if (!dropdownContainer.contains(e.target)) {
            dropdownContainer.classList.remove('active');
          }
        });
      }

      // Logout handler inside dropdown
      document.getElementById('nav-logout-btn')?.addEventListener('click', () => this.logout());
    } else {
      const plainAuthBtns = navActions.querySelectorAll('.auth-guest-btn');
      plainAuthBtns.forEach(btn => btn.style.display = 'inline-flex');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Auth.updateNavUI();

  // Login Form Submission Handler
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (data.success) {
          Auth.setUser(data.data, data.data.token);
          Toast.success(data.message || 'Login successful!');
          setTimeout(() => {
            if (data.data.role === 'admin') {
              window.location.href = 'admin.html';
            } else {
              window.location.href = 'vehicles.html';
            }
          }, 1000);
        } else {
          Toast.error(data.message || 'Login failed');
        }
      } catch (err) {
        Toast.error('Network error during login');
      }
    });
  }

  // Register Form Submission Handler
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const password = document.getElementById('password').value;
      const address = document.getElementById('address')?.value.trim() || '';
      const identityType = document.getElementById('identityType')?.value || 'Licence';
      const identityNumber = document.getElementById('identityNumber')?.value.trim() || '';

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password, address, identityType, identityNumber })
        });
        const data = await res.json();

        if (data.success) {
          Auth.setUser(data.data, data.data.token);
          Toast.success('Account created successfully!');
          setTimeout(() => {
            window.location.href = 'vehicles.html';
          }, 1000);
        } else {
          Toast.error(data.message || 'Registration failed');
        }
      } catch (err) {
        Toast.error('Network error during registration');
      }
    });
  }
});

window.Auth = Auth;
