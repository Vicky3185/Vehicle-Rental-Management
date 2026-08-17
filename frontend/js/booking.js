/* =========================================================
   ANTIGRAVITY VEHICLE RENTAL MANAGEMENT SYSTEM
   BOOKING & DYNAMIC RENT CALCULATION MODULE
   ========================================================= */

let selectedVehicleData = null;

function getSecurityDeposit(category) {
  switch (category) {
    case 'Bikes': return 1000;
    case 'Cars': return 3000;
    case 'Bus': return 4000;
    case 'Trucks': return 8000;
    default: return 2000;
  }
}

function updateBillingBreakdown() {
  if (!selectedVehicleData) return;

  const pickupInput = document.getElementById('pickupDate');
  const returnInput = document.getElementById('returnDate');

  if (!pickupInput || !returnInput) return;

  const pickupDate = new Date(pickupInput.value);
  const returnDate = new Date(returnInput.value);

  if (isNaN(pickupDate.getTime()) || isNaN(returnDate.getTime()) || returnDate < pickupDate) {
    document.getElementById('lbl-days').innerText = '0 Days';
    document.getElementById('lbl-price-day').innerText = `₹${selectedVehicleData.pricePerDay}`;
    document.getElementById('lbl-base-amount').innerText = '₹0';
    document.getElementById('lbl-gst').innerText = '₹0';
    document.getElementById('lbl-deposit').innerText = `₹${getSecurityDeposit(selectedVehicleData.category)}`;
    document.getElementById('lbl-grand-total').innerText = '₹0';
    return;
  }

  const diffTime = Math.abs(returnDate - pickupDate);
  let days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (days < 1) days = 1;

  const baseAmount = days * selectedVehicleData.pricePerDay;
  const gstAmount = Math.round(baseAmount * 0.18);
  const deposit = getSecurityDeposit(selectedVehicleData.category);
  const grandTotal = baseAmount + gstAmount + deposit;

  document.getElementById('lbl-days').innerText = `${days} Day${days > 1 ? 's' : ''}`;
  document.getElementById('lbl-price-day').innerText = `₹${selectedVehicleData.pricePerDay}`;
  document.getElementById('lbl-base-amount').innerText = `₹${baseAmount.toLocaleString('en-IN')}`;
  document.getElementById('lbl-gst').innerText = `₹${gstAmount.toLocaleString('en-IN')}`;
  document.getElementById('lbl-deposit').innerText = `₹${deposit.toLocaleString('en-IN')}`;
  document.getElementById('lbl-grand-total').innerText = `₹${grandTotal.toLocaleString('en-IN')}`;
}

async function initBookingPage() {
  const urlParams = new URLSearchParams(window.location.search);
  let vehicleId = urlParams.get('vehicleId');

  // Pre-fill user data if logged in
  const user = Auth.getUser();
  if (user) {
    if (document.getElementById('customerName')) document.getElementById('customerName').value = user.name || '';
    if (document.getElementById('customerEmail')) document.getElementById('customerEmail').value = user.email || '';
    if (document.getElementById('customerPhone')) document.getElementById('customerPhone').value = user.phone || '';
    if (document.getElementById('customerAddress')) document.getElementById('customerAddress').value = user.address || '';
    if (document.getElementById('identityType')) document.getElementById('identityType').value = user.identityType || 'Driving Licence';
    if (document.getElementById('identityNumber')) document.getElementById('identityNumber').value = user.identityNumber || '';
  }

  // Pre-fill pickup/return dates with default (Today & Tomorrow)
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 2);

  const formatLocalDate = (d) => d.toISOString().split('T')[0];

  const pickupInput = document.getElementById('pickupDate');
  const returnInput = document.getElementById('returnDate');

  if (pickupInput && !pickupInput.value) pickupInput.value = formatLocalDate(today);
  if (returnInput && !returnInput.value) returnInput.value = formatLocalDate(tomorrow);

  // Fetch all vehicles for select dropdown if vehicleId is not specified or to allow changing
  const vehicleSelect = document.getElementById('vehicleSelect');

  try {
    const res = await fetch('/api/vehicles');
    const data = await res.json();

    if (data.success && data.data.length > 0) {
      if (vehicleSelect) {
        const categories = [...new Set(data.data.map(v => v.category))];
        let optionsHtml = '';
        categories.forEach(cat => {
          optionsHtml += `<optgroup label="--- ${cat.toUpperCase()} ---">`;
          data.data.filter(v => v.category === cat).forEach(v => {
            const isSelected = v._id === vehicleId ? 'selected' : '';
            optionsHtml += `<option value="${v._id}" ${isSelected}>${v.name} (₹${v.pricePerDay}/day)</option>`;
          });
          optionsHtml += `</optgroup>`;
        });
        vehicleSelect.innerHTML = optionsHtml;
      }

      if (!vehicleId) {
        vehicleId = data.data[0]._id;
      }

      selectedVehicleData = data.data.find(v => v._id === vehicleId) || data.data[0];
      renderVehicleSummaryCard(selectedVehicleData);
      updateBillingBreakdown();
    }
  } catch (err) {
    console.error(err);
    Toast.error('Failed to load vehicles for booking');
  }

  // Event Listeners for Date and Vehicle Select changes
  if (pickupInput) pickupInput.addEventListener('change', updateBillingBreakdown);
  if (returnInput) returnInput.addEventListener('change', updateBillingBreakdown);
  if (vehicleSelect) {
    vehicleSelect.addEventListener('change', async (e) => {
      const selectedId = e.target.value;
      const res = await fetch(`/api/vehicles/${selectedId}`);
      const d = await res.json();
      if (d.success) {
        selectedVehicleData = d.data;
        renderVehicleSummaryCard(selectedVehicleData);
        updateBillingBreakdown();

        const box = document.getElementById('vehicle-select-box');
        if (box) {
          box.style.borderColor = 'var(--accent-emerald)';
          box.style.boxShadow = '0 0 16px rgba(16, 185, 129, 0.3)';
          setTimeout(() => {
            box.style.borderColor = 'var(--accent-primary)';
            box.style.boxShadow = 'none';
          }, 700);
        }
      }
    });
  }

  // Booking Form Submission Handler
  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!Auth.isLoggedIn()) {
        Toast.error('Please login to complete your vehicle booking');
        setTimeout(() => window.location.href = 'login.html', 1200);
        return;
      }

      const body = {
        vehicleId: selectedVehicleData._id,
        customerName: document.getElementById('customerName').value,
        customerPhone: document.getElementById('customerPhone').value,
        customerEmail: document.getElementById('customerEmail').value,
        customerAddress: document.getElementById('customerAddress').value,
        identityType: document.getElementById('identityType').value,
        identityNumber: document.getElementById('identityNumber').value,
        pickupDate: document.getElementById('pickupDate').value,
        returnDate: document.getElementById('returnDate').value,
        specialRequest: document.getElementById('specialRequest')?.value || '',
        paymentMethod: document.getElementById('paymentMethod')?.value || 'UPI',
      };

      try {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Auth.getToken()}`,
          },
          body: JSON.stringify(body),
        });

        const result = await res.json();

        if (result.success) {
          Toast.success('Booking Successful! Directing to History...');
          setTimeout(() => {
            window.location.href = 'booking-history.html';
          }, 1200);
        } else {
          Toast.error(result.message || 'Booking submission failed');
        }
      } catch (err) {
        Toast.error('Network error during booking creation');
      }
    });
  }
}

function renderVehicleSummaryCard(v) {
  if (!v) return;

  // 1. Render Inline Preview inside the Selection Box (Left Panel)
  const inlinePreview = document.getElementById('inline-vehicle-preview');
  if (inlinePreview) {
    inlinePreview.innerHTML = `
      <div style="background: var(--bg-secondary); border: 1.5px solid var(--accent-primary); border-radius: var(--radius-md); padding: 1rem; display: flex; gap: 1rem; align-items: center; box-shadow: 0 6px 16px rgba(99, 102, 241, 0.12); transition: all 0.3s ease;">
        <img src="${v.image}" alt="${v.name}" style="width: 110px; height: 75px; object-fit: cover; border-radius: var(--radius-sm); border: 1px solid var(--border-color);" onerror="this.src='https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80'">
        <div style="flex: 1;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap;">
            <div>
              <span class="badge-category" style="font-size: 0.72rem; padding: 0.15rem 0.5rem; text-transform: uppercase;">${v.category} &bull; ${v.subcategory}</span>
              <h4 style="font-size: 1.1rem; font-weight: 800; color: var(--text-primary); margin: 0.2rem 0 0 0;">${v.name}</h4>
              <small style="color: var(--text-secondary); font-weight: 600;">Brand: ${v.brand || 'VehicleRM'}</small>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 1.25rem; font-weight: 800; color: var(--accent-emerald);">₹${v.pricePerDay}</div>
              <small style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">Daily Rent</small>
            </div>
          </div>
          <div style="display: flex; gap: 0.85rem; margin-top: 0.5rem; font-size: 0.8rem; color: var(--text-secondary); flex-wrap: wrap;">
            <span><i class="fas fa-gas-pump" style="color: var(--accent-cyan);"></i> ${v.fuelType || 'Petrol/EV'}</span>
            <span><i class="fas fa-cog" style="color: var(--accent-secondary);"></i> ${v.transmission || 'Automatic'}</span>
            <span><i class="fas fa-user-friends" style="color: var(--accent-amber);"></i> ${v.seats || '5'} Seats</span>
            <span><i class="fas fa-star" style="color: var(--accent-amber);"></i> ${v.rating || 4.8} Rating</span>
          </div>
        </div>
      </div>
    `;
  }

  // 2. Render Sidebar Card (Right Panel)
  const container = document.getElementById('selected-vehicle-card');
  if (container) {
    container.innerHTML = `
      <div style="display:flex; gap:1.2rem; align-items:center; flex-wrap:wrap;">
        <img src="${v.image}" alt="${v.name}" style="width:120px; height:85px; object-fit:cover; border-radius:var(--radius-sm); border:1px solid var(--border-color);" onerror="this.src='https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80'">
        <div style="flex:1;">
          <div style="font-size:0.75rem; font-weight:800; color:var(--accent-primary); text-transform:uppercase; letter-spacing:0.5px;"><i class="fas fa-check-circle"></i> Vehicle Selected for Rent</div>
          <h4 style="font-size:1.15rem; font-weight:800; color:var(--text-primary); margin:0.2rem 0">${v.name}</h4>
          <span style="font-size:0.85rem; color:var(--accent-cyan); font-weight:600">${v.category} &bull; ${v.subcategory}</span>
          <div style="font-size:1.1rem; font-weight:800; color:var(--accent-emerald); margin-top:0.3rem">₹${v.pricePerDay} <span style="font-size:0.8rem; font-weight:500; color:var(--text-secondary)">/ day</span></div>
        </div>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('booking-form')) {
    initBookingPage();
  }
});
