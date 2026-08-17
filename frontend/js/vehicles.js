/* =========================================================
   ANTIGRAVITY VEHICLE RENTAL MANAGEMENT SYSTEM
   VEHICLES CATALOG & FILTERING MODULE
   ========================================================= */

let currentCategory = '';
let currentSearch = '';
let currentSort = '';

async function fetchAndRenderVehicles() {
  const fleetGrid = document.getElementById('fleet-grid');
  if (!fleetGrid) return;

  fleetGrid.innerHTML = `
    <div style="grid-column: 1/-1; text-align: center; padding: 4rem 0;">
      <div class="spinner" style="margin: 0 auto 1rem auto;"></div>
      <p style="color:var(--text-secondary);">Loading available vehicles...</p>
    </div>
  `;

  try {
    let url = '/api/vehicles?';
    if (currentCategory && currentCategory !== 'All') {
      url += `category=${encodeURIComponent(currentCategory)}&`;
    }
    if (currentSearch) {
      url += `search=${encodeURIComponent(currentSearch)}&`;
    }
    if (currentSort) {
      url += `sort=${encodeURIComponent(currentSort)}&`;
    }

    const res = await fetch(url);
    const data = await res.json();

    if (!data.success || data.data.length === 0) {
      fleetGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 4rem 0;" class="glass-panel">
          <i class="fas fa-car-side" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
          <h3>No vehicles found</h3>
          <p style="color:var(--text-secondary);">Try adjusting your category or search term.</p>
        </div>
      `;
      return;
    }

    fleetGrid.innerHTML = data.data.map(v => `
      <div class="glass-card vehicle-card">
        <div class="vehicle-img-wrap">
          <img src="${v.image}" alt="${v.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80'">
          <span class="badge-category">${v.category} &bull; ${v.subcategory}</span>
          <span class="badge-price">₹${v.pricePerDay}<small>/day</small></span>
        </div>
        <div class="vehicle-content">
          <div class="vehicle-title-wrap">
            <div>
              <h3 class="vehicle-title">${v.name}</h3>
              <span class="vehicle-brand">${v.brand}</span>
            </div>
            <div style="color: var(--accent-amber); font-weight: 700; font-size: 0.9rem;">
              <i class="fas fa-star"></i> ${v.rating || 4.8}
            </div>
          </div>
          <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.75rem; line-clamp:2; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
            ${v.description || 'Premium ride with top performance and maximum comfort.'}
          </p>
          <div class="vehicle-specs">
            <div class="spec-item"><i class="fas fa-gas-pump"></i> ${v.fuelType}</div>
            <div class="spec-item"><i class="fas fa-cog"></i> ${v.transmission}</div>
            <div class="spec-item"><i class="fas fa-tachometer-alt"></i> ${v.mileage}</div>
            <div class="spec-item"><i class="fas fa-user-friends"></i> ${v.seats} Seats</div>
          </div>
          <div class="vehicle-actions">
            <a href="vehicle-details.html?id=${v._id}" class="btn btn-sm btn-secondary" style="flex:1">Details</a>
            <a href="booking.html?vehicleId=${v._id}" class="btn btn-sm btn-primary" style="flex:1"><i class="fas fa-calculator"></i> Calculate Rent</a>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    fleetGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; color: var(--accent-rose);">
        Failed to fetch vehicles. Please ensure backend server is active.
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Read URL search parameters (e.g. ?category=Cars&search=BMW&sort=price-asc)
  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get('category');
  const searchParam = urlParams.get('search');
  const sortParam = urlParams.get('sort');

  if (categoryParam) {
    currentCategory = categoryParam;
  }
  if (searchParam) {
    currentSearch = searchParam;
  }
  if (sortParam) {
    currentSort = sortParam;
  }

  // Category Pill Clicks & Initial Active State Sync
  const categoryPills = document.querySelectorAll('.category-pills .pill-btn');
  let matchedPill = false;

  categoryPills.forEach(pill => {
    const pillCat = pill.getAttribute('data-category');
    if (currentCategory && pillCat && pillCat.toLowerCase() === currentCategory.toLowerCase()) {
      categoryPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      matchedPill = true;
    }

    pill.addEventListener('click', () => {
      categoryPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentCategory = pill.getAttribute('data-category');
      fetchAndRenderVehicles();
    });
  });

  // If no category matched or category is empty, ensure 'All' pill is active
  if (!matchedPill && (!currentCategory || currentCategory === 'All')) {
    const allPill = document.querySelector('.category-pills .pill-btn[data-category="All"]');
    if (allPill) {
      categoryPills.forEach(p => p.classList.remove('active'));
      allPill.classList.add('active');
    }
  }

  // Search Input Handler & Sync
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    if (currentSearch) {
      searchInput.value = currentSearch;
    }
    let timeout;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        currentSearch = e.target.value.trim();
        fetchAndRenderVehicles();
      }, 300);
    });
  }

  // Sort Select Handler & Sync
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    if (currentSort) {
      sortSelect.value = currentSort;
    }
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      fetchAndRenderVehicles();
    });
  }

  // Initial Fetch if Fleet Grid Exists
  if (document.getElementById('fleet-grid')) {
    fetchAndRenderVehicles();
  }
});
