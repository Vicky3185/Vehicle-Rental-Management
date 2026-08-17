const Booking = require('../models/Booking');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Owner = require('../models/Owner');
const dbMemoryService = require('../services/dbMemoryService');
const { buildInvoiceData } = require('../services/invoiceService');

// @desc Get Invoice Details for Booking
// @route GET /api/invoices/:bookingId
exports.getInvoice = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    let booking, customer, vehicle, owner;
    if (dbMemoryService.isInMemoryMode()) {
      booking = dbMemoryService.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Invoice not found for this booking' });
      }
      customer = dbMemoryService.findUserById(typeof booking.customer === 'string' ? booking.customer : booking.customer._id);
      vehicle = dbMemoryService.getVehicleById(typeof booking.vehicle === 'string' ? booking.vehicle : booking.vehicle._id);
      owner = dbMemoryService.getOwner();
    } else {
      booking = await Booking.findById(bookingId).populate('customer vehicle');
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Invoice not found for this booking' });
      }
      customer = booking.customer;
      vehicle = booking.vehicle;
      owner = await Owner.findOne();
    }

    const invoiceData = buildInvoiceData(booking, customer, vehicle, owner);

    res.json({
      success: true,
      invoice: invoiceData
    });
  } catch (err) {
    next(err);
  }
};
