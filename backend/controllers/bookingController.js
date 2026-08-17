const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const Payment = require('../models/Payment');

const getSecurityDeposit = (category) => {
  switch (category) {
    case 'Bikes':
      return 1000;
    case 'Cars':
      return 3000;
    case 'Bus':
      return 4000;
    case 'Trucks':
      return 8000;
    default:
      return 2000;
  }
};

// @desc    Calculate rental costs dynamically
// @route   POST /api/bookings/calculate
// @access  Public
exports.calculateRent = async (req, res) => {
  try {
    const { vehicleId, pickupDate, returnDate } = req.body;

    if (!vehicleId || !pickupDate || !returnDate) {
      return res.status(400).json({ success: false, message: 'Please provide vehicleId, pickupDate, and returnDate' });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    const start = new Date(pickupDate);
    const end = new Date(returnDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid dates provided' });
    }

    const diffTime = Math.abs(end - start);
    let rentalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (rentalDays < 1) rentalDays = 1;

    const baseAmount = rentalDays * vehicle.pricePerDay;
    const gstAmount = Math.round(baseAmount * 0.18);
    const securityDeposit = getSecurityDeposit(vehicle.category);
    const grandTotal = baseAmount + gstAmount + securityDeposit;

    res.json({
      success: true,
      data: {
        vehicleName: vehicle.name,
        category: vehicle.category,
        pricePerDay: vehicle.pricePerDay,
        rentalDays,
        baseAmount,
        gstAmount,
        securityDeposit,
        grandTotal,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const {
      vehicleId,
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      identityType,
      identityNumber,
      pickupDate,
      returnDate,
      specialRequest,
      paymentMethod,
    } = req.body;

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (!vehicle.isAvailable) {
      return res.status(400).json({ success: false, message: 'Selected vehicle is currently unavailable' });
    }

    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diffTime = Math.abs(end - start);
    let rentalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (rentalDays < 1) rentalDays = 1;

    const baseAmount = rentalDays * vehicle.pricePerDay;
    const gstAmount = Math.round(baseAmount * 0.18);
    const securityDeposit = getSecurityDeposit(vehicle.category);
    const grandTotal = baseAmount + gstAmount + securityDeposit;

    // Unique Booking ID generator
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const bookingId = `AG-${dateStr}-${randomNum}`;

    const booking = await Booking.create({
      bookingId,
      user: req.user._id,
      vehicle: vehicleId,
      customerName: customerName || req.user.name,
      customerPhone: customerPhone || req.user.phone,
      customerEmail: customerEmail || req.user.email,
      customerAddress: customerAddress || req.user.address || 'Default Address',
      identityType: identityType || req.user.identityType || 'Driving Licence',
      identityNumber: identityNumber || req.user.identityNumber || 'DL-PENDING',
      pickupDate: start,
      returnDate: end,
      rentalDays,
      pricePerDay: vehicle.pricePerDay,
      baseAmount,
      gstAmount,
      securityDeposit,
      grandTotal,
      specialRequest: specialRequest || '',
      status: 'pending',
      paymentStatus: 'unpaid',
    });

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking submitted successfully! Proceed to pay now or from My Bookings.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Process payment for a booking
// @route   POST /api/bookings/:id/pay
// @access  Private
exports.payBooking = async (req, res) => {
  try {
    const { paymentMethod } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to pay for this booking' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Booking is already paid' });
    }

    booking.paymentStatus = 'paid';
    await booking.save();

    // Record Payment
    const txnId = `TXN-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const payment = await Payment.create({
      transactionId: txnId,
      booking: booking._id,
      user: req.user._id,
      amount: booking.grandTotal,
      paymentMethod: paymentMethod || 'UPI',
      status: 'SUCCESS',
    });

    res.json({
      success: true,
      data: { booking, payment },
      message: 'Payment confirmed successfully! Status updated to Paid.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged in user bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('vehicle')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get booking details by ID
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vehicle')
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure authorized access
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (booking.status === 'completed' || booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: `Booking cannot be cancelled because it is already ${booking.status}` });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ success: true, data: booking, message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
