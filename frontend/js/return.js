/* ==========================================================================
   Vehicle Return Process & Late Fine Calculator Controller
   ========================================================================== */

function openReturnModal(bookingId) {
  const modal = document.getElementById('return-modal');
  const body = document.getElementById('return-modal-body');

  const todayStr = new Date().toISOString().split('T')[0];

  body.innerHTML = `
    <div style="text-align:center; margin-bottom:20px;">
      <i class="fas fa-undo-alt fa-3x" style="color:var(--accent-gold); margin-bottom:10px;"></i>
      <h3>Vehicle Return & Inspection</h3>
      <p style="color:var(--text-secondary); font-size:0.9rem;">Submit vehicle return parameters for owner approval.</p>
    </div>

    <form onsubmit="handleReturnSubmit(event, '${bookingId}')">
      <div style="margin-bottom:15px;">
        <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:6px;">Actual Return Date</label>
        <input type="date" id="return-actual-date" class="search-input" value="${todayStr}" required>
      </div>

      <div style="margin-bottom:15px;">
        <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:6px;">Vehicle Inspection Condition</label>
        <select id="return-inspection-passed" class="filter-select" style="width:100%;">
          <option value="true">Passed (No Damages)</option>
          <option value="false">Flagged (Scratches or Minor Damage)</option>
        </select>
      </div>

      <div style="margin-bottom:20px;">
        <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:6px;">Damage / Inspection Notes</label>
        <textarea id="return-damage-notes" class="search-input" rows="2" placeholder="e.g. Fuel tank full, zero scratch marks."></textarea>
      </div>

      <button type="submit" class="btn btn-primary" style="width:100%;">
        <i class="fas fa-paper-plane"></i> Submit Return Request
      </button>
    </form>
  `;

  modal.classList.add('active');
}

async function handleReturnSubmit(e, bookingId) {
  e.preventDefault();

  const actualReturnDate = document.getElementById('return-actual-date').value;
  const inspectionPassed = document.getElementById('return-inspection-passed').value === 'true';
  const damageNotes = document.getElementById('return-damage-notes').value || 'None';

  try {
    const res = await APIClient.post('/returns/submit', {
      bookingId,
      actualReturnDate,
      inspectionPassed,
      damageNotes
    });

    closeModal('return-modal');
    showToast(res.message, 'success');

    if (AuthManager.isOwner()) {
      approveReturnAction(bookingId);
    } else {
      if (window.renderMyBookingsPage) renderMyBookingsPage();
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function approveReturnAction(bookingId) {
  try {
    const res = await APIClient.post(`/returns/${bookingId}/approve`);
    showToast(res.message, 'success');
    if (window.DashboardView) DashboardView.fetchAndRenderDashboard();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

window.openReturnModal = openReturnModal;
window.handleReturnSubmit = handleReturnSubmit;
window.approveReturnAction = approveReturnAction;
