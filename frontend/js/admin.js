/* =========================================================
   ANTIGRAVITY VEHICLE RENTAL MANAGEMENT SYSTEM
   ADMIN CONTROL PANEL MODULE
   ========================================================= */

async function initAdminDashboard() {
  if (!Auth.isLoggedIn() || !Auth.isAdmin()) {
    Toast.error('Access denied: Admin permissions required');
    setTimeout(() => window.location.href = 'login.html', 1000);
    return;
  }

  await loadAdminStats();
  await loadAdminBookings();
  await loadAdminVehicles();
  await loadAdminUsers();

  setupAdminTabs();
}

async function loadAdminStats() {
  try {
    const res = await fetch('/api/admin/stats', {
      headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
    });
    const data = await res.json();

    if (data.success) {
      const s = data.data;
      if (document.getElementById('stat-total-customers')) document.getElementById('stat-total-customers').innerText = s.totalCustomers;
      if (document.getElementById('stat-total-vehicles')) document.getElementById('stat-total-vehicles').innerText = s.totalVehicles;
      if (document.getElementById('stat-total-bookings')) document.getElementById('stat-total-bookings').innerText = s.totalBookings;
      if (document.getElementById('stat-total-revenue')) document.getElementById('stat-total-revenue').innerText = `₹${s.totalRevenue.toLocaleString('en-IN')}`;
    }
  } catch (err) {
    Toast.error('Failed to load admin stats');
  }
}

async function loadAdminBookings() {
  const tableBody = document.getElementById('admin-bookings-body');
  if (!tableBody) return;

  try {
    const res = await fetch('/api/admin/bookings', {
      headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
    });
    const data = await res.json();

    if (!data.success || data.data.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center">No bookings placed yet.</td></tr>`;
      return;
    }

    tableBody.innerHTML = data.data.map(b => `
      <tr>
        <td style="font-weight:700; color:var(--accent-primary)">${b.bookingId}</td>
        <td>
          <div style="font-weight:600; color:var(--text-primary)">${b.customerName}</div>
          <small style="color:var(--text-muted)">${b.customerPhone}</small>
        </td>
        <td>${b.vehicle ? b.vehicle.name : 'N/A'}</td>
        <td>${new Date(b.pickupDate).toLocaleDateString()} - ${new Date(b.returnDate).toLocaleDateString()}</td>
        <td style="font-weight:800; color:var(--accent-emerald)">₹${b.grandTotal.toLocaleString('en-IN')}</td>
        <td>
          <span class="badge-status badge-${b.status}">${b.status}</span>
          <br><small style="font-weight:700; color:${b.paymentStatus === 'paid' ? '#10b981' : '#ef4444'}">${(b.paymentStatus || 'unpaid').toUpperCase()}</small>
        </td>
        <td>
          <div style="display:flex; gap:0.4rem">
            ${b.status === 'pending' ? `
              <button onclick="updateStatus('${b._id}', 'approved')" class="btn btn-sm btn-success" title="Approve"><i class="fas fa-check"></i></button>
              <button onclick="updateStatus('${b._id}', 'rejected')" class="btn btn-sm btn-danger" title="Reject"><i class="fas fa-times"></i></button>
            ` : ''}
            ${b.status === 'approved' ? `
              <button onclick="updateStatus('${b._id}', 'completed')" class="btn btn-sm btn-primary" title="Complete"><i class="fas fa-flag-checkered"></i></button>
            ` : ''}
          </div>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    Toast.error('Failed to load admin bookings');
  }
}

async function updateStatus(bookingId, status) {
  try {
    const res = await fetch(`/api/admin/bookings/${bookingId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Auth.getToken()}`
      },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      Toast.success(`Booking status updated to ${status}`);
      loadAdminStats();
      loadAdminBookings();
    } else {
      Toast.error(data.message || 'Status update failed');
    }
  } catch (err) {
    Toast.error('Network error');
  }
}

async function loadAdminVehicles() {
  const tableBody = document.getElementById('admin-vehicles-body');
  if (!tableBody) return;

  try {
    const res = await fetch('/api/vehicles');
    const data = await res.json();

    if (!data.success || data.data.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center">No vehicles available.</td></tr>`;
      return;
    }

    tableBody.innerHTML = data.data.map(v => `
      <tr>
        <td><img src="${v.image}" style="width:50px; height:35px; object-fit:cover; border-radius:4px"></td>
        <td style="font-weight:700">${v.name}</td>
        <td>${v.category} &bull; ${v.subcategory}</td>
        <td style="font-weight:800; color:var(--accent-primary)">₹${v.pricePerDay}</td>
        <td><span class="badge-status badge-${v.isAvailable ? 'approved' : 'rejected'}">${v.isAvailable ? 'AVAILABLE' : 'RENTED'}</span></td>
        <td>
          <button onclick="deleteVehicle('${v._id}')" class="btn btn-sm btn-danger"><i class="fas fa-trash"></i> Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    Toast.error('Failed to load admin vehicles');
  }
}

async function deleteVehicle(id) {
  if (!confirm('Are you sure you want to delete this vehicle?')) return;

  try {
    const res = await fetch(`/api/vehicles/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
    });
    const data = await res.json();
    if (data.success) {
      Toast.success('Vehicle deleted successfully');
      loadAdminStats();
      loadAdminVehicles();
    } else {
      Toast.error(data.message || 'Delete failed');
    }
  } catch (err) {
    Toast.error('Error deleting vehicle');
  }
}

async function loadAdminUsers() {
  const tableBody = document.getElementById('admin-users-body');
  if (!tableBody) return;

  try {
    const res = await fetch('/api/admin/users', {
      headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
    });
    const data = await res.json();

    if (!data.success || data.data.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center">No registered customers.</td></tr>`;
      return;
    }

    tableBody.innerHTML = data.data.map(u => `
      <tr>
        <td style="font-weight:700">${u.name}</td>
        <td>${u.email}</td>
        <td>${u.phone}</td>
        <td>${u.identityType}: ${u.identityNumber || 'N/A'}</td>
        <td>${new Date(u.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } catch (err) {
    Toast.error('Failed to load customers');
  }
}

function setupAdminTabs() {
  const tabBtns = document.querySelectorAll('.admin-tab-btn');
  const tabPanels = document.querySelectorAll('.admin-tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.style.display = 'none');

      btn.classList.add('active');
      const panel = document.getElementById(`tab-${target}`);
      if (panel) panel.style.display = 'block';
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('admin-dashboard-root')) {
    initAdminDashboard();
  }

  // Add Vehicle Form Handler
  const addVehicleForm = document.getElementById('add-vehicle-form');
  if (addVehicleForm) {
    addVehicleForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = {
        name: document.getElementById('v-name').value,
        brand: document.getElementById('v-brand').value,
        category: document.getElementById('v-category').value,
        subcategory: document.getElementById('v-subcategory').value,
        pricePerDay: Number(document.getElementById('v-price').value),
        fuelType: document.getElementById('v-fuel').value,
        transmission: document.getElementById('v-transmission').value,
        mileage: document.getElementById('v-mileage').value,
        seats: Number(document.getElementById('v-seats').value),
        image: document.getElementById('v-image').value,
        description: document.getElementById('v-desc').value,
      };

      try {
        const res = await fetch('/api/vehicles', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Auth.getToken()}`
          },
          body: JSON.stringify(body)
        });
        const data = await res.json();
        if (data.success) {
          Toast.success('New vehicle added to fleet!');
          closeModal('add-vehicle-modal');
          addVehicleForm.reset();
          loadAdminStats();
          loadAdminVehicles();
        } else {
          Toast.error(data.message || 'Failed to add vehicle');
        }
      } catch (err) {
        Toast.error('Network error');
      }
    });
  }
});

window.updateStatus = updateStatus;
window.deleteVehicle = deleteVehicle;
