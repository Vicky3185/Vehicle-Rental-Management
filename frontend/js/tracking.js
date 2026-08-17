/* ==========================================================================
   Live GPS Vehicle Tracking & Map Renderer (Leaflet.js)
   ========================================================================== */

let leafletMapInstance = null;
let vehicleMarkerInstance = null;
let trackingInterval = null;

async function openLiveTrackingMap(bookingId) {
  window.location.hash = `#tracking?bookingId=${bookingId}`;
  renderLiveTrackingPage(bookingId);
}

async function renderLiveTrackingPage(bookingId) {
  const container = document.getElementById('tracking-view-container');
  if (!container) return;

  try {
    const data = await APIClient.get(`/delivery/tracking/${bookingId}`);
    const { tracking } = data;

    container.innerHTML = `
      <div class="tracking-wrapper fade-in">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
          <div>
            <h2><i class="fas fa-satellite-dish" style="color:var(--accent-gold);"></i> Live GPS Vehicle Tracking</h2>
            <p style="color:var(--text-secondary);">Real-time vehicle telemetry and delivery progress</p>
          </div>
          <button class="btn btn-sm btn-secondary" onclick="window.history.back()">Back</button>
        </div>

        <div class="tracking-grid">
          <div class="map-container-card glass-panel">
            <div class="map-floating-info">
              <div>
                <span style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase;">Estimated Arrival</span>
                <div class="eta-badge" id="live-eta-timer">${tracking.telemetry.estimatedArrivalTimeStr}</div>
              </div>
              <div style="border-left:1px solid var(--glass-border); padding-left:15px;">
                <span style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase;">Live Speed</span>
                <div style="font-size:1.2rem; font-weight:700; color:var(--accent-cyan);" id="live-speed-indicator">${tracking.telemetry.speedKmH} km/h</div>
              </div>
            </div>

            <div id="leaflet-map"></div>
          </div>

          <div class="tracking-sidebar">
            <div class="driver-card glass-panel">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80" class="driver-avatar">
              <div class="driver-info">
                <h4>${tracking.driver.name}</h4>
                <p><i class="fas fa-phone-alt" style="color:var(--accent-gold);"></i> ${tracking.driver.phone}</p>
                <span class="status-badge available" style="margin-top:5px;">Verified Driver</span>
              </div>
            </div>

            <div class="status-tracker-card glass-panel">
              <h4>Delivery Progress</h4>
              <div class="step-progress-bar">
                <div class="progress-step completed">
                  <div class="step-icon"><i class="fas fa-check"></i></div>
                  <div class="step-content">
                    <h5>Booking Confirmed</h5>
                    <p>Vehicle assigned and prepped</p>
                  </div>
                </div>

                <div class="progress-step ${tracking.telemetry.progressPercentage > 20 ? 'completed' : 'active'}">
                  <div class="step-icon"><i class="fas fa-box"></i></div>
                  <div class="step-content">
                    <h5>Picked Up from Hub</h5>
                    <p>Connaught Place Depot</p>
                  </div>
                </div>

                <div class="progress-step active">
                  <div class="step-icon"><i class="fas fa-truck"></i></div>
                  <div class="step-content">
                    <h5>In Transit</h5>
                    <p>Live route navigation active</p>
                  </div>
                </div>

                <div class="progress-step">
                  <div class="step-icon"><i class="fas fa-key"></i></div>
                  <div class="step-content">
                    <h5>Key Handover</h5>
                    <p>At customer doorstep</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    setTimeout(() => initLeafletMap(tracking), 100);
  } catch (err) {
    container.innerHTML = `<div style="padding:40px; text-align:center;">Failed to load tracking: ${err.message}</div>`;
  }
}

function initLeafletMap(tracking) {
  if (typeof L === 'undefined') {
    console.error('Leaflet JS not loaded');
    return;
  }

  const start = tracking.route.pickupCoords;
  const current = tracking.route.currentCoords;
  const drop = tracking.route.dropCoords;

  if (leafletMapInstance) {
    leafletMapInstance.remove();
  }

  leafletMapInstance = L.map('leaflet-map').setView([current.lat, current.lng], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(leafletMapInstance);

  // Markers
  L.marker([start.lat, start.lng]).addTo(leafletMapInstance).bindPopup('Pickup Depot (New Delhi)');
  L.marker([drop.lat, drop.lng]).addTo(leafletMapInstance).bindPopup(`Destination: ${tracking.customer.name}`);

  // Moving Vehicle Marker
  const carIcon = L.divIcon({
    html: '<i class="fas fa-car-side fa-2x" style="color: #e5b842; filter: drop-shadow(0 0 8px rgba(229,184,66,0.8));"></i>',
    className: 'custom-leaflet-car-icon',
    iconSize: [30, 30]
  });

  vehicleMarkerInstance = L.marker([current.lat, current.lng], { icon: carIcon }).addTo(leafletMapInstance).bindPopup('Live Vehicle Location').openPopup();

  // Polyline Route
  const routeLine = L.polyline([
    [start.lat, start.lng],
    [current.lat, current.lng],
    [drop.lat, drop.lng]
  ], { color: '#00d2ff', weight: 4, opacity: 0.8, dashArray: '8, 8' }).addTo(leafletMapInstance);

  leafletMapInstance.fitBounds(routeLine.getBounds(), { padding: [50, 50] });
  setTimeout(() => {
    if (leafletMapInstance) leafletMapInstance.invalidateSize();
  }, 300);

  // Simulate Live Movement Animation
  if (trackingInterval) clearInterval(trackingInterval);
  let step = 0;
  trackingInterval = setInterval(() => {
    step += 0.02;
    if (step > 1) step = 0;

    const curLat = start.lat + (drop.lat - start.lat) * step;
    const curLng = start.lng + (drop.lng - start.lng) * step;

    if (vehicleMarkerInstance) {
      vehicleMarkerInstance.setLatLng([curLat, curLng]);
    }

    const etaTimer = document.getElementById('live-eta-timer');
    if (etaTimer) {
      const rem = Math.max(2, Math.round(30 * (1 - step)));
      etaTimer.innerText = `${rem} Mins`;
    }
  }, 1000);
}

window.openLiveTrackingMap = openLiveTrackingMap;
window.renderLiveTrackingPage = renderLiveTrackingPage;
