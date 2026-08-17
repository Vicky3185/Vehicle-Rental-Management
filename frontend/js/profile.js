/* =========================================================
   ANTIGRAVITY VEHICLE RENTAL MANAGEMENT SYSTEM
   PROFILE HUB & BOOKING HISTORY RECEIPT SYSTEM
   ========================================================= */

async function loadUserProfile() {
  if (!Auth.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  try {
    const res = await fetch('/api/auth/profile', {
      headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
    });
    const data = await res.json();

    if (data.success) {
      const user = data.data;
      if (document.getElementById('profile-name')) document.getElementById('profile-name').innerText = `Hi ${user.name}`;
      if (document.getElementById('profile-email')) document.getElementById('profile-email').innerText = user.email;
      if (document.getElementById('profile-role')) document.getElementById('profile-role').innerText = user.role.toUpperCase();

      if (document.getElementById('edit-name')) document.getElementById('edit-name').value = user.name || '';
      if (document.getElementById('edit-phone')) document.getElementById('edit-phone').value = user.phone || '';
      if (document.getElementById('edit-address')) document.getElementById('edit-address').value = user.address || '';
      if (document.getElementById('edit-identityType')) document.getElementById('edit-identityType').value = user.identityType || 'Licence';
      if (document.getElementById('edit-identityNumber')) document.getElementById('edit-identityNumber').value = user.identityNumber || '';
    }
  } catch (err) {
    Toast.error('Failed to load profile');
  }
}

async function loadBookingHistory() {
  const container = document.getElementById('booking-history-table-body');
  if (!container) return;

  if (!Auth.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  try {
    const res = await fetch('/api/bookings/my-bookings', {
      headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
    });
    const data = await res.json();

    if (!data.success || data.data.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding: 2rem;">No bookings found. <a href="vehicles.html" style="color:var(--accent-primary)">Book a vehicle now!</a></td>
        </tr>
      `;
      return;
    }

    container.innerHTML = data.data.map(b => {
      const isPaid = b.paymentStatus === 'paid';
      return `
        <tr>
          <td style="font-weight:700; color:var(--accent-primary);">${b.bookingId}</td>
          <td>
            <div style="font-weight:600; color:var(--text-primary);">${b.vehicle ? b.vehicle.name : 'Vehicle'}</div>
            <small style="color:var(--text-muted);">${b.vehicle ? b.vehicle.category : ''}</small>
          </td>
          <td>${new Date(b.pickupDate).toLocaleDateString()} to ${new Date(b.returnDate).toLocaleDateString()} (${b.rentalDays} Days)</td>
          <td style="font-weight:800; color:var(--accent-emerald);">₹${b.grandTotal.toLocaleString('en-IN')}</td>
          <td><span class="badge-status badge-${b.status}">${b.status}</span></td>
          <td>
            ${isPaid 
              ? `<span class="badge-status badge-approved" style="background:rgba(16, 185, 129, 0.15); color:#10b981; border:1px solid rgba(16, 185, 129, 0.3)"><i class="fas fa-check-circle"></i> PAID</span>`
              : `<button onclick="openPaymentModal('${b._id}', '${b.bookingId}', ${b.grandTotal}, '${b.vehicle ? b.vehicle.name.replace(/'/g, "\\'") : 'Vehicle'}')" class="btn btn-sm btn-primary" style="padding:0.45rem 0.85rem; font-size:0.82rem; font-weight:700;">
                  <i class="fas fa-credit-card"></i> Pay Now
                </button>`
            }
          </td>
          <td>
            <button onclick="viewReceipt('${b._id}')" class="btn btn-sm btn-secondary" title="View Receipt">
              <i class="fas fa-file-invoice"></i> Receipt
            </button>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    Toast.error('Failed to load booking history');
  }
}

function openPaymentModal(bookingId, bookingNo, totalAmount, vehicleName) {
  const modalContent = document.getElementById('payment-modal-content');
  if (!modalContent) return;

  modalContent.innerHTML = `
    <div style="text-align:center; margin-bottom:1.5rem; border-bottom:1px solid var(--border-color); padding-bottom:1rem">
      <i class="fas fa-wallet" style="font-size:2.2rem; color:var(--accent-cyan); margin-bottom:0.5rem"></i>
      <h2 style="font-size:1.4rem; font-weight:800">Complete Vehicle Booking Payment</h2>
      <p style="font-size:0.85rem; color:var(--text-secondary)">Booking Ref: <strong>${bookingNo}</strong></p>
    </div>

    <div style="background:var(--bg-primary); padding:1rem; border-radius:var(--radius-sm); margin-bottom:1.5rem">
      <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.9rem">
        <span>Vehicle Reserved:</span>
        <strong>${vehicleName}</strong>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:1.1rem; font-weight:800; color:var(--accent-emerald); border-top:1px dashed var(--border-color); padding-top:0.5rem">
        <span>Amount Payable:</span>
        <span>₹${totalAmount.toLocaleString('en-IN')}</span>
      </div>
    </div>

    <form onsubmit="processBookingPayment(event, '${bookingId}')">
      <div class="form-group">
        <label class="form-label"><i class="fas fa-credit-card"></i> Select Payment Method</label>
        <select id="modalPaymentMethod" class="form-control" required>
          <option value="UPI">UPI (Google Pay / PhonePe / Paytm / BHIM)</option>
          <option value="Credit Card">Credit / Debit Card</option>
          <option value="Net Banking">Net Banking (HDFC, ICICI, SBI, Axis)</option>
          <option value="Cash">Cash Payment at Pickup</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Payment Detail / Reference</label>
        <input type="text" id="modalPaymentInput" class="form-control" placeholder="e.g. UPI ID or Card Number (Demo)" required>
      </div>

      <div style="display:flex; gap:1rem; margin-top:1.5rem; justify-content:flex-end">
        <button type="button" onclick="closeModal('payment-modal')" class="btn btn-secondary">Cancel</button>
        <button type="submit" class="btn btn-primary" style="padding:0.75rem 1.5rem">
          <i class="fas fa-lock"></i> Confirm & Pay ₹${totalAmount.toLocaleString('en-IN')}
        </button>
      </div>
    </form>
  `;

  openModal('payment-modal');
}

async function processBookingPayment(event, bookingId) {
  event.preventDefault();
  const paymentMethod = document.getElementById('modalPaymentMethod')?.value || 'UPI';

  try {
    const res = await fetch(`/api/bookings/${bookingId}/pay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Auth.getToken()}`,
      },
      body: JSON.stringify({ paymentMethod }),
    });

    const data = await res.json();
    if (data.success) {
      Toast.success('Payment Confirmed! Status updated to PAID.');
      closeModal('payment-modal');
      loadBookingHistory();
    } else {
      Toast.error(data.message || 'Payment failed. Please try again.');
    }
  } catch (err) {
    Toast.error('Network error during payment confirmation.');
  }
}

async function viewReceipt(bookingId) {
  try {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
    });
    const data = await res.json();

    if (data.success) {
      const b = data.data;
      const receiptContent = document.getElementById('receipt-modal-content');
      const isPaid = b.paymentStatus === 'paid';
      if (receiptContent) {
        receiptContent.innerHTML = `
          <div style="text-align:center; margin-bottom:1.5rem; border-bottom:1px solid var(--border-color); padding-bottom:1rem">
            <i class="fas fa-car-side" style="font-size:2rem; color:var(--accent-primary); margin-bottom:0.5rem"></i>
            <h2 style="font-size:1.5rem; font-weight:800">VehicleRM VEHICLE RENTALS</h2>
            <p style="font-size:0.85rem; color:var(--text-secondary)">OFFICIAL BOOKING RECEIPT</p>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:1rem; font-size:0.9rem">
            <div>
              <strong>Receipt No:</strong> ${b.bookingId}<br>
              <strong>Date:</strong> ${new Date(b.createdAt).toLocaleDateString()}
            </div>
            <div style="text-align:right">
              <strong>Approval:</strong> <span class="badge-status badge-${b.status}">${b.status.toUpperCase()}</span><br>
              <strong>Payment:</strong> ${isPaid ? '<span style="color:#10b981; font-weight:700">PAID</span>' : '<span style="color:#ef4444; font-weight:700">UNPAID</span>'}
            </div>
          </div>
          <div style="background:var(--bg-primary); padding:1rem; border-radius:var(--radius-sm); margin-bottom:1rem; font-size:0.9rem">
            <strong>Customer Info:</strong><br>
            Name: ${b.customerName}<br>
            Mobile: ${b.customerPhone}<br>
            Email: ${b.customerEmail}<br>
            Identity: ${b.identityType} (${b.identityNumber})
          </div>
          <table class="data-table" style="margin-bottom:1rem; font-size:0.85rem">
            <thead>
              <tr>
                <th>Item</th>
                <th>Rate / Days</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${b.vehicle ? b.vehicle.name : 'Vehicle Rental'}</td>
                <td>₹${b.pricePerDay} × ${b.rentalDays} Days</td>
                <td>₹${b.baseAmount}</td>
              </tr>
              <tr>
                <td>GST (18%)</td>
                <td>Tax</td>
                <td>₹${b.gstAmount}</td>
              </tr>
              <tr>
                <td>Refundable Security Deposit</td>
                <td>Deposit</td>
                <td>₹${b.securityDeposit}</td>
              </tr>
            </tbody>
          </table>
          <div style="display:flex; justify-content:space-between; font-weight:800; font-size:1.2rem; margin-top:1rem; padding-top:0.75rem; border-top:2px solid var(--accent-primary)">
            <span>Grand Total:</span>
            <span style="color:var(--accent-emerald)">₹${b.grandTotal.toLocaleString('en-IN')}</span>
          </div>
          <div style="margin-top:1.5rem; display:flex; gap:1rem; justify-content:flex-end">
            ${!isPaid ? `<button onclick="closeModal('receipt-modal'); openPaymentModal('${b._id}', '${b.bookingId}', ${b.grandTotal}, '${b.vehicle ? b.vehicle.name.replace(/'/g, "\\'") : 'Vehicle'}')" class="btn btn-primary"><i class="fas fa-credit-card"></i> Pay Now</button>` : ''}
            <button onclick="window.print()" class="btn btn-secondary"><i class="fas fa-print"></i> Print / PDF</button>
            <button onclick="closeModal('receipt-modal')" class="btn btn-secondary">Close</button>
          </div>
        `;
        openModal('receipt-modal');
      }
    }
  } catch (err) {
    Toast.error('Could not load receipt');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('profile-name')) {
    loadUserProfile();
  }
  if (document.getElementById('booking-history-table-body')) {
    loadBookingHistory();
  }

  // Profile Update Form
  const profileForm = document.getElementById('profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = {
        name: document.getElementById('edit-name').value,
        phone: document.getElementById('edit-phone').value,
        address: document.getElementById('edit-address').value,
        identityType: document.getElementById('edit-identityType').value,
        identityNumber: document.getElementById('edit-identityNumber').value,
      };

      try {
        const res = await fetch('/api/auth/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Auth.getToken()}`
          },
          body: JSON.stringify(body)
        });
        const data = await res.json();
        if (data.success) {
          Auth.setUser(data.data, data.data.token);
          Toast.success('Profile updated successfully!');
          loadUserProfile();
        } else {
          Toast.error(data.message || 'Update failed');
        }
      } catch (err) {
        Toast.error('Network error');
      }
    });
  }
});

window.viewReceipt = viewReceipt;
window.openPaymentModal = openPaymentModal;
window.processBookingPayment = processBookingPayment;
