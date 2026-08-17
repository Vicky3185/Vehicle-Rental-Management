/**
 * Live Vehicle Tracking Telemetry Simulator
 */
class TrackingService {
  /**
   * Interpolates coordinates along route for simulated live movement
   */
  getSimulatedTelemetry(startCoords, endCoords, progressPercentage = 0.5) {
    const p = Math.max(0, Math.min(1, progressPercentage));
    const currentLat = startCoords.lat + (endCoords.lat - startCoords.lat) * p;
    const currentLng = startCoords.lng + (endCoords.lng - startCoords.lng) * p;
    
    // Remaining time estimation
    const totalMins = 40;
    const remainingMins = Math.max(2, Math.round(totalMins * (1 - p)));

    return {
      currentCoords: {
        lat: Number(currentLat.toFixed(6)),
        lng: Number(currentLng.toFixed(6))
      },
      speedKmH: Math.floor(35 + Math.random() * 20), // 35 - 55 km/h speed
      estimatedArrivalMins: remainingMins,
      estimatedArrivalTimeStr: `${remainingMins} Mins`,
      progressPercentage: Math.round(p * 100)
    };
  }
}

module.exports = new TrackingService();
