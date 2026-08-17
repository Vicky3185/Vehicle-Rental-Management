/* ==========================================================================
   Vehicle Catalog & Fleet Filter Engine
   ========================================================================== */

class CatalogView {
  static currentCategory = 'All';
  static currentSearch = '';
  static currentSort = 'price_asc';
  static vehiclesList = [];

  static async init() {
    this.setupEventListeners();
    await this.fetchAndRenderVehicles();
  }

  static setupEventListeners() {
    const searchInput = document.getElementById('catalog-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.currentSearch = e.target.value;
        this.fetchAndRenderVehicles();
      });
    }

    const sortSelect = document.getElementById('catalog-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.currentSort = e.target.value;
        this.fetchAndRenderVehicles();
      });
    }
  }

  static selectCategory(category) {
    this.currentCategory = category;

    // Update active category tab UI
    document.querySelectorAll('.category-chip').forEach(chip => {
      if (chip.getAttribute('data-category') === category) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });

    this.fetchAndRenderVehicles();
  }

  static async fetchAndRenderVehicles() {
    const grid = document.getElementById('vehicles-catalog-grid');
    if (!grid) return;

    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px;"><i class="fas fa-spinner fa-spin fa-2x" style="color: var(--accent-gold);"></i><p style="margin-top:12px; font-weight:600; color:var(--text-secondary);">Loading Indian Fleet...</p></div>`;

    try {
      const query = new URLSearchParams();
      if (this.currentCategory !== 'All') query.append('category', this.currentCategory);
      if (this.currentSearch) query.append('search', this.currentSearch);
      if (this.currentSort) query.append('sortBy', this.currentSort);

      const data = await APIClient.get(`/vehicles?${query.toString()}`);
      this.vehiclesList = data.vehicles;

      if (!this.vehiclesList.length) {
        grid.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 60px;" class="glass-panel">
            <i class="fas fa-car-side fa-3x" style="color: var(--text-muted); margin-bottom: 15px;"></i>
            <h3>No Vehicles Found</h3>
            <p style="color: var(--text-secondary); margin-top:8px;">Try clearing your search query or selecting another category.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = this.vehiclesList.map(v => {
        const fuelIcon = v.fuelType === 'Electric' ? 'fa-bolt' : v.fuelType === 'Diesel' ? 'fa-oil-can' : 'fa-gas-pump';
        const isAvailable = v.availabilityStatus === 'Available';
        return `
          <div class="vehicle-card glass-panel fade-in">
            <div class="vehicle-card-img-wrapper">
              <img src="${v.image}" class="vehicle-card-img" alt="${v.name}">
              <span class="vehicle-fuel-badge"><i class="fas ${fuelIcon}"></i> ${v.fuelType}</span>
              <span class="badge ${isAvailable ? 'badge-emerald' : 'badge-rose'} vehicle-card-badge">
                ${v.availabilityStatus}
              </span>
            </div>
            <div class="vehicle-card-body">
              <div>
                <div class="vehicle-header-row">
                  <span class="vehicle-brand">${v.brand}</span>
                  <div class="vehicle-rating"><i class="fas fa-star"></i> ${v.rating} (${v.totalReviews || 0})</div>
                </div>
                <h3 class="vehicle-title">${v.name}</h3>
                <p style="font-size:0.8rem; color: var(--text-muted); margin-top:4px;"><i class="fas fa-location-dot" style="color:var(--accent-rose);"></i> ${v.currentLocationName || 'India'}</p>
              </div>
              
              <div class="specs-grid">
                <div class="spec-item"><i class="fas ${fuelIcon}"></i> ${v.fuelType}</div>
                <div class="spec-item"><i class="fas fa-gear"></i> ${v.transmission}</div>
                <div class="spec-item"><i class="fas fa-users"></i> ${v.seats} Seats</div>
                <div class="spec-item"><i class="fas fa-gauge-high"></i> ${v.mileage}</div>
              </div>

              <div class="vehicle-card-footer">
                <div class="price-tag">
                  <span class="price-amount">₹${v.pricePerDay.toLocaleString('en-IN')}</span>
                  <span class="price-unit">Per Day</span>
                </div>
                <button class="btn btn-sm ${isAvailable ? 'btn-primary' : 'btn-secondary'}" 
                        ${!isAvailable ? 'disabled style="opacity:0.6; cursor:not-allowed;"' : ''}
                        onclick="openBookingModal('${v._id}')">
                  <i class="fas fa-key"></i> ${isAvailable ? 'Book Now' : 'Booked'}
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--accent-rose); padding:40px;">Failed to load vehicles. ${err.message}</div>`;
    }
  }
}

window.CatalogView = CatalogView;
