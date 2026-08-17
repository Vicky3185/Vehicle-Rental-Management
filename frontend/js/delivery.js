/* ==========================================================================
   Delivery Staff Dashboard Controller
   ========================================================================== */

class DeliveryView {
  static async init() {
    const container = document.getElementById('delivery-view-container');
    if (!container) return;

    if (!AuthManager.isLoggedIn()) {
      container.innerHTML = `
        <div class="dashboard-container fade-in" style="max-width: 750px; margin: 80px auto; text-align: center;">
          <div class="glass-panel" style="padding: 45px 35px;">
            <i class="fas fa-truck-fast fa-3x" style="color: var(--accent-gold); margin-bottom: 20px;"></i>
            <h2 style="font-size: 2rem; font-weight: 800; margin-bottom: 12px;">Delivery Dispatch Hub</h2>
            <p style="color: var(--text-secondary); font-size: 1.05rem; margin-bottom: 30px;">
              Log in to access assigned vehicle dispatches, customer contact info, and live GPS route navigation.
            </p>
            <button class="btn btn-primary btn-lg" onclick="openLoginModal('customer')">
              <i class="fas fa-sign-in-alt"></i> Login Access
            </button>
          </div>
        </div>
      `;
      return;
    }

    try {
      const data = await APIClient.get('/delivery');
      const deliveries = data.deliveries;

      container.innerHTML = `
        <div class="dashboard-container fade-in">
          <div class="dashboard-header">
            <div>
              <h2><i class="fas fa-truck" style="color:var(--accent-gold);"></i> Delivery Staff Dispatch Hub</h2>
              <p>Assigned vehicle drops, customer contacts, and live route navigation.</p>
            </div>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap:25px;">
            ${deliveries.map(d => `
              <div class="glass-panel" style="padding:22px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                  <span class="status-badge in-transit">${d.deliveryStatus}</span>
                  <span style="font-size:0.85rem; color:var(--text-muted);"><i class="fas fa-clock"></i> ETA: ${d.estimatedArrivalTime || '20 Mins'}</span>
                </div>

                <h3 style="font-size:1.2rem; margin-bottom:10px;">${d.customerName}</h3>
                <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:6px;"><i class="fas fa-phone-alt" style="color:var(--accent-gold);"></i> ${d.customerPhone}</p>
                <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:15px;"><i class="fas fa-map-marker-alt" style="color:var(--accent-rose);"></i> ${d.customerAddress}</p>

                <div style="display:flex; gap:10px; border-top:1px solid var(--glass-border); padding-top:15px;">
                  <button class="btn btn-sm btn-primary" onclick="openLiveTrackingMap('${d.booking._id || d.booking}')">
                    <i class="fas fa-route"></i> Live Route Navigation
                  </button>
                  <button class="btn btn-sm btn-secondary" onclick="DeliveryView.toggleStatus('${d._id || d.id}', '${d.deliveryStatus}')">
                    Update Status
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div style="padding:40px; text-align:center;">Failed to load delivery hub: ${err.message}</div>`;
    }
  }

  static async toggleStatus(id, current) {
    const nextStatus = current === 'In Transit' ? 'Delivered' : 'In Transit';
    try {
      await APIClient.patch(`/delivery/${id}/status`, { deliveryStatus: nextStatus });
      showToast(`Status updated to ${nextStatus}`, 'success');
      this.init();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
}

window.DeliveryView = DeliveryView;
