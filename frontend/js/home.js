/* ==========================================================================
   Home Page Hero Slider, Animated Counters & Quick Search Logic
   ========================================================================== */

class HomeView {
  static currentSlide = 0;
  static slideInterval = null;

  static init() {
    this.startHeroSlider();
    this.initCounters();
    this.loadPopularVehicles();
    this.initDefaultDates();
  }

  static initDefaultDates() {
    const startInput = document.getElementById('hero-start-date');
    const endInput = document.getElementById('hero-end-date');
    if (startInput && endInput) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 2);

      startInput.value = today.toISOString().split('T')[0];
      endInput.value = tomorrow.toISOString().split('T')[0];
    }
  }

  static startHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    if (!slides.length) return;

    if (this.slideInterval) clearInterval(this.slideInterval);

    this.slideInterval = setInterval(() => {
      slides[this.currentSlide].classList.remove('active');
      this.currentSlide = (this.currentSlide + 1) % slides.length;
      slides[this.currentSlide].classList.add('active');
    }, 4500);
  }

  static initCounters() {
    const counters = document.querySelectorAll('.stat-counter');
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      let count = 0;
      const speed = target / 50;

      const updateCount = () => {
        count += speed;
        if (count < target) {
          counter.innerText = Math.ceil(count).toLocaleString('en-IN');
          setTimeout(updateCount, 25);
        } else {
          counter.innerText = target.toLocaleString('en-IN');
        }
      };
      updateCount();
    });
  }

  static triggerQuickSearch() {
    const catSelect = document.getElementById('hero-category-select');
    const selectedCategory = catSelect ? catSelect.value : 'All';

    // Navigate to catalog
    window.location.hash = '#catalog';

    // Filter catalog
    if (window.CatalogView) {
      setTimeout(() => {
        window.CatalogView.selectCategory(selectedCategory);
      }, 100);
    }
  }

  static async loadPopularVehicles() {
    const container = document.getElementById('popular-vehicles-grid');
    if (!container) return;

    try {
      const data = await APIClient.get('/vehicles?sortBy=rating');
      const popular = data.vehicles.slice(0, 3);

      container.innerHTML = popular.map(v => {
        const fuelIcon = v.fuelType === 'Electric' ? 'fa-bolt' : v.fuelType === 'Diesel' ? 'fa-oil-can' : 'fa-gas-pump';
        return `
          <div class="vehicle-card glass-panel fade-in">
            <div class="vehicle-card-img-wrapper">
              <img src="${v.image}" class="vehicle-card-img" alt="${v.name}">
              <span class="vehicle-fuel-badge"><i class="fas ${fuelIcon}"></i> ${v.fuelType}</span>
              <span class="badge badge-gold vehicle-card-badge">${v.category}</span>
            </div>
            <div class="vehicle-card-body">
              <div>
                <div class="vehicle-header-row">
                  <span class="vehicle-brand">${v.brand}</span>
                  <div class="vehicle-rating"><i class="fas fa-star"></i> ${v.rating}</div>
                </div>
                <h3 class="vehicle-title">${v.name}</h3>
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
                <button class="btn btn-sm btn-primary" onclick="openBookingModal('${v._id}')">
                  <i class="fas fa-key"></i> Book Now
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      console.error('Failed to load popular vehicles:', err);
    }
  }
}

window.HomeView = HomeView;
