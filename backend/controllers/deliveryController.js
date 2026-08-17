const Delivery = require('../models/Delivery');
const Booking = require('../models/Booking');
const dbMemoryService = require('../services/dbMemoryService');
const trackingService = require('../services/trackingService');

// @desc Get Delivery Tasks / Dashboard View
// @route GET /api/delivery
exports.getDeliveries = async (req, res, next) => {
  try {
    if (dbMemoryService.isInMemoryMode()) {
      const deliveries = dbMemoryService.getDeliveries();
      return res.json({
        success: true,
        count: deliveries.length,
        deliveries
      });
    }

    const deliveries = await Delivery.find().populate('booking').sort({ createdAt: -1 });
    res.json({
      success: true,
      count: deliveries.length,
      deliveries
    });
  } catch (err) {
    next(err);
  }
};

// @desc Get Live Tracking Info for a Booking
// @route GET /api/delivery/tracking/:bookingId
exports.getLiveTracking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    let delivery, booking;
    if (dbMemoryService.isInMemoryMode()) {
      delivery = dbMemoryService.getDeliveryByBooking(bookingId);
      booking = dbMemoryService.getBookingById(bookingId);
    } else {
      delivery = await Delivery.findOne({ booking: bookingId }).populate('booking');
      booking = await Booking.findById(bookingId).populate('vehicle customer');
    }

    // Default simulated delivery state if none created yet
    if (!delivery) {
      delivery = {
        _id: 'del_sim_' + bookingId,
        booking: bookingId,
        deliveryPersonName: 'Vikram Singh (Staff ID: DS-104)',
        deliveryPersonPhone: '+91 98112 34567',
        customerName: req.user.name || 'Aarav Patel',
        customerPhone: req.user.phone || '+91 98123 45678',
        customerAddress: req.user.address || '45 Lotus Tower, MG Road, Gurgaon',
        pickupLocation: 'DriveIndia Connaught Place Hub, Delhi',
        pickupCoords: { lat: 28.6315, lng: 77.2167 },
        dropCoords: { lat: 28.4950, lng: 77.0890 },
        currentCoords: { lat: 28.5800, lng: 77.1600 },
        deliveryStatus: 'In Transit',
        estimatedArrivalTime: '20 Mins'
      };
    }

    // Compute live progress telemetry
    const progress = (Date.now() % 60000) / 60000; // 0 to 1 loop over 60 seconds
    const telemetry = trackingService.getSimulatedTelemetry(delivery.pickupCoords, delivery.dropCoords, progress);

    res.json({
      success: true,
      tracking: {
        deliveryId: delivery._id,
        deliveryStatus: delivery.deliveryStatus,
        driver: {
          name: delivery.deliveryPersonName,
          phone: delivery.deliveryPersonPhone
        },
        customer: {
          name: delivery.customerName,
          phone: delivery.customerPhone,
          address: delivery.customerAddress
        },
        route: {
          pickupCoords: delivery.pickupCoords,
          currentCoords: telemetry.currentCoords,
          dropCoords: delivery.dropCoords
        },
        telemetry
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc Update Delivery Status (Delivery Staff / Owner)
// @route PATCH /api/delivery/:id/status
exports.updateDeliveryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { deliveryStatus } = req.body; // 'Assigned', 'Picked Up', 'In Transit', 'Delivered'

    if (dbMemoryService.isInMemoryMode()) {
      const updated = dbMemoryService.updateDelivery(id, { deliveryStatus });
      return res.json({
        success: true,
        message: `Delivery status updated to ${deliveryStatus}`,
        delivery: updated
      });
    }

    const delivery = await Delivery.findByIdAndUpdate(id, { deliveryStatus }, { new: true });
    res.json({
      success: true,
      message: `Delivery status updated to ${deliveryStatus}`,
      delivery
    });
  } catch (err) {
    next(err);
  }
};
