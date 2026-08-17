/* ==========================================================================
   Owner Dashboard & Analytics Controller (Chart.js Integration)
   ========================================================================== */

class DashboardView {
  static categoryPieChartInstance = null;
  static revenueLineChartInstance = null;
  static bookingBarChartInstance = null;

  static async init() {
    const container = document.getElementById('dashboard-view-container');
    if (!container) return;

    if (!AuthManager.isOwner()) {
      container.innerHTML = `
        <div class="dashboard-container fade-in" style="max-width: 750px; margin: 80px auto; text-align: center;">
          <div class="glass-panel" style="padding: 45px 35px;">
            <i class="fas fa-crown fa-3x" style="color: var(--accent-gold); margin-bottom: 20px;"></i>
            <h2 style="font-size: 2rem; font-weight: 800; margin-bottom: 12px;">Executive Owner Portal</h2>
            <p style="color: var(--text-secondary); font-size: 1.05rem; margin-bottom: 30px;">
              Log in with an Owner account to view real-time fleet analytics, revenue reports, active bookings, and fleet controls.
            </p>
            <div style="display:flex; justify-content:center; gap:15px; flex-wrap:wrap;">
              <button class="btn btn-primary btn-lg" onclick="openLoginModal('owner')">
                <i class="fas fa-sign-in-alt"></i> Login to Owner Portal
              </button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    await this.fetchAndRenderDashboard();
  }

  static async fetchAndRenderDashboard() {
    const container = document.getElementById('dashboard-view-container');
    if (!container) return;

    try {
      const data = await APIClient.get('/owner/dashboard');
      const { metrics, charts, recentBookings, notifications } = data;

      container.innerHTML = `
        <div class="dashboard-container fade-in">
          <div class="dashboard-header">
            <div class="dashboard-title">
              <h2><i class="fas fa-crown" style="color: var(--accent-gold);"></i> Executive Owner Dashboard</h2>
              <p>Real-time fleet performance, financial metrics, and active bookings.</p>
            </div>
            <div>
              <button class="btn btn-secondary btn-sm" onclick="DashboardView.openOwnerProfileModal()">
                <i class="fas fa-building"></i> Edit Company Profile
              </button>
              <button class="btn btn-primary btn-sm" onclick="DashboardView.fetchAndRenderDashboard()">
                <i class="fas fa-sync-alt"></i> Refresh Data
              </button>
            </div>
          </div>

          <!-- KPI Metric Cards Grid -->
          <div class="kpi-grid">
            <div class="kpi-card glass-panel">
              <div class="kpi-icon"><i class="fas fa-car"></i></div>
              <div class="kpi-info">
                <h3>${metrics.totalVehicles}</h3>
                <p>Total Vehicles</p>
              </div>
            </div>

            <div class="kpi-card glass-panel emerald">
              <div class="kpi-icon"><i class="fas fa-check-circle"></i></div>
              <div class="kpi-info">
                <h3>${metrics.availableVehicles}</h3>
                <p>Available Fleet</p>
              </div>
            </div>

            <div class="kpi-card glass-panel cyan">
              <div class="kpi-icon"><i class="fas fa-key"></i></div>
              <div class="kpi-info">
                <h3>${metrics.bookedVehicles}</h3>
                <p>Currently Booked</p>
              </div>
            </div>

            <div class="kpi-card glass-panel purple">
              <div class="kpi-icon"><i class="fas fa-undo-alt"></i></div>
              <div class="kpi-info">
                <h3>${metrics.returnedVehicles}</h3>
                <p>Returned Vehicles</p>
              </div>
            </div>

            <div class="kpi-card glass-panel rose">
              <div class="kpi-icon"><i class="fas fa-exclamation-triangle"></i></div>
              <div class="kpi-info">
                <h3>${metrics.lateReturnedVehicles}</h3>
                <p>Late Returned</p>
              </div>
            </div>

            <div class="kpi-card glass-panel emerald">
              <div class="kpi-icon"><i class="fas fa-rupee-sign"></i></div>
              <div class="kpi-info">
                <h3>₹${metrics.totalRevenue.toLocaleString('en-IN')}</h3>
                <p>Total Revenue</p>
              </div>
            </div>

            <div class="kpi-card glass-panel cyan">
              <div class="kpi-icon"><i class="fas fa-calendar-alt"></i></div>
              <div class="kpi-info">
                <h3>₹${metrics.monthlyRevenue.toLocaleString('en-IN')}</h3>
                <p>Monthly Revenue</p>
              </div>
            </div>

            <div class="kpi-card glass-panel">
              <div class="kpi-icon"><i class="fas fa-star"></i></div>
              <div class="kpi-info">
                <h3>${metrics.averageRating} / 5.0</h3>
                <p>${metrics.totalReviews} Feedback Ratings</p>
              </div>
            </div>
          </div>

          <!-- Dashboard Charts Section -->
          <div class="charts-grid">
            <div class="chart-card glass-panel">
              <h3><i class="fas fa-chart-line" style="color:var(--accent-gold);"></i> Revenue Analytics (Monthly Trend)</h3>
              <div class="chart-wrapper">
                <canvas id="revenueLineChart"></canvas>
              </div>
            </div>

            <div class="chart-card glass-panel">
              <h3><i class="fas fa-chart-pie" style="color:var(--accent-cyan);"></i> Fleet Category Distribution</h3>
              <div class="chart-wrapper">
                <canvas id="categoryPieChart"></canvas>
              </div>
            </div>
          </div>

          <!-- Activity & Notifications Stream -->
          <div class="activity-section">
            <div class="table-card glass-panel">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                <h3><i class="fas fa-history" style="color:var(--accent-emerald);"></i> Recent Booking Activity</h3>
                <span style="font-size:0.8rem; color:var(--text-muted);">Live updates</span>
              </div>
              
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Booking #</th>
                    <th>Customer</th>
                    <th>Dates</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${recentBookings.map(b => `
                    <tr>
                      <td style="font-weight:700; color:var(--accent-gold);">${b.bookingNumber || b._id}</td>
                      <td>${b.customer?.name || 'Customer'}</td>
                      <td>${b.pickupDate} → ${b.returnDate}</td>
                      <td>₹${b.estimatedCost?.toLocaleString('en-IN')}</td>
                      <td><span class="status-badge ${b.bookingStatus?.toLowerCase().replace(' ', '-')}">${b.bookingStatus}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div class="notification-card glass-panel">
              <h3><i class="fas fa-bell" style="color:var(--accent-gold);"></i> Real-Time Notifications</h3>
              <div class="notification-list">
                ${notifications.map(n => `
                  <div class="notification-item ${!n.isRead ? 'unread' : ''}">
                    <i class="fas fa-info-circle"></i>
                    <div>
                      <h4>${n.title}</h4>
                      <p>${n.message}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      this.renderCharts(charts);
    } catch (err) {
      container.innerHTML = `<div style="padding:40px; text-align:center; color:var(--accent-rose);">Failed to load Dashboard: ${err.message}</div>`;
    }
  }

  static renderCharts(charts) {
    if (typeof Chart === 'undefined') return;

    // 1. Revenue Line Chart
    const lineCtx = document.getElementById('revenueLineChart')?.getContext('2d');
    if (lineCtx) {
      if (this.revenueLineChartInstance) this.revenueLineChartInstance.destroy();
      this.revenueLineChartInstance = new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: charts.revenueLineChart.labels,
          datasets: [{
            label: 'Monthly Revenue (₹)',
            data: charts.revenueLineChart.series,
            borderColor: '#e5b842',
            backgroundColor: 'rgba(229, 184, 66, 0.1)',
            fill: true,
            tension: 0.4,
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: '#94a3b8' } } },
          scales: {
            x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
            y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
          }
        }
      });
    }

    // 2. Category Pie Chart
    const pieCtx = document.getElementById('categoryPieChart')?.getContext('2d');
    if (pieCtx) {
      if (this.categoryPieChartInstance) this.categoryPieChartInstance.destroy();
      this.categoryPieChartInstance = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels: charts.categoryPieChart.labels,
          datasets: [{
            data: charts.categoryPieChart.series,
            backgroundColor: ['#e5b842', '#00d2ff', '#10b981', '#8b5cf6', '#f43f5e', '#3b82f6', '#ec4899', '#f97316', '#64748b']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } }
        }
      });
    }
  }

  static async openOwnerProfileModal() {
    try {
      const data = await APIClient.get('/owner/profile');
      const o = data.owner;

      const modal = document.getElementById('owner-profile-modal');
      const body = document.getElementById('owner-profile-modal-body');

      body.innerHTML = `
        <form onsubmit="DashboardView.saveOwnerProfile(event)">
          <div style="margin-bottom:15px;">
            <label style="display:block; font-size:0.85rem; color:var(--text-secondary);">Company Name</label>
            <input type="text" id="owner-company-name" class="search-input" value="${o.companyName || ''}" required>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-bottom:15px;">
            <div>
              <label style="display:block; font-size:0.85rem; color:var(--text-secondary);">Owner Name</label>
              <input type="text" id="owner-name" class="search-input" value="${o.ownerName || ''}" required>
            </div>
            <div>
              <label style="display:block; font-size:0.85rem; color:var(--text-secondary);">Phone Number</label>
              <input type="text" id="owner-phone" class="search-input" value="${o.phoneNumber || ''}" required>
            </div>
          </div>
          <div style="margin-bottom:15px;">
            <label style="display:block; font-size:0.85rem; color:var(--text-secondary);">Office Address</label>
            <input type="text" id="owner-address" class="search-input" value="${o.officeAddress || ''}" required>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-bottom:15px;">
            <div>
              <label style="display:block; font-size:0.85rem; color:var(--text-secondary);">GST Number</label>
              <input type="text" id="owner-gst" class="search-input" value="${o.gstNumber || ''}">
            </div>
            <div>
              <label style="display:block; font-size:0.85rem; color:var(--text-secondary);">Business Timings</label>
              <input type="text" id="owner-timings" class="search-input" value="${o.businessTiming || ''}">
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Save Owner Profile</button>
        </form>
      `;

      modal.classList.add('active');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  static async saveOwnerProfile(e) {
    e.preventDefault();
    try {
      await APIClient.put('/owner/profile', {
        companyName: document.getElementById('owner-company-name').value,
        ownerName: document.getElementById('owner-name').value,
        phoneNumber: document.getElementById('owner-phone').value,
        officeAddress: document.getElementById('owner-address').value,
        gstNumber: document.getElementById('owner-gst').value,
        businessTiming: document.getElementById('owner-timings').value
      });

      showToast('Owner Business Profile saved!', 'success');
      closeModal('owner-profile-modal');
      this.fetchAndRenderDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
}

window.DashboardView = DashboardView;
