const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const dbMemoryService = require('../services/dbMemoryService');
const notificationService = require('../notifications/notificationService');
const { generateInvoiceNo } = require('../utils/helpers');

// @desc Process Rental Payment
// @route POST /api/payments/process
exports.processPayment = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod = 'UPI', simulatedStatus = 'Success' } = req.body;
    const customer = req.user;

    let booking;
    if (dbMemoryService.isInMemoryMode()) {
      booking = dbMemoryService.getBookingById(bookingId);
    } else {
      booking = await Booking.findById(bookingId);
    }

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking reference not found' });
    }

    const transactionId = `${paymentMethod.toUpperCase()}-${Date.now()}`;
    const amount = booking.estimatedCost + (booking.lateCharge || 0);

    if (simulatedStatus === 'Failed') {
      if (dbMemoryService.isInMemoryMode()) {
        dbMemoryService.addPayment({
          _id: 'pay_' + Date.now(),
          booking: bookingId,
          customer: customer._id,
          amount,
          paymentMethod,
          transactionId,
          status: 'Failed',
          paymentDate: new Date()
        });
      }

      notificationService.createNotification({
        title: 'Payment Failed',
        message: `Payment of ₹${amount.toLocaleString('en-IN')} for Booking #${booking.bookingNumber} failed.`,
        type: 'Payment Failed'
      });

      return res.status(400).json({
        success: false,
        message: 'Payment transaction failed. Please retry with a valid payment method.'
      });
    }

    // Success Payment Path
    if (dbMemoryService.isInMemoryMode()) {
      const paymentObj = {
        _id: 'pay_' + Date.now(),
        booking: bookingId,
        customer: customer._id,
        amount,
        paymentMethod,
        transactionId,
        status: 'Success',
        paymentDate: new Date()
      };

      dbMemoryService.addPayment(paymentObj);
      dbMemoryService.updateBooking(bookingId, { paymentStatus: 'Completed' });

      // Generate invoice
      const invoiceObj = {
        _id: 'inv_' + Date.now(),
        invoiceNumber: generateInvoiceNo(),
        booking: bookingId,
        customer: customer._id,
        issueDate: new Date().toISOString().split('T')[0],
        subTotal: Math.round(amount * 0.82),
        gstTax: amount - Math.round(amount * 0.82),
        lateCharge: booking.lateCharge || 0,
        grandTotal: amount,
        paymentStatus: 'Completed'
      };
      dbMemoryService.addInvoice(invoiceObj);

      notificationService.createNotification({
        title: 'Payment Successful',
        message: `₹${amount.toLocaleString('en-IN')} received via ${paymentMethod} for Booking #${booking.bookingNumber}`,
        type: 'Payment Success'
      });

      return res.json({
        success: true,
        message: 'Payment processed successfully!',
        transactionId,
        payment: paymentObj,
        invoice: invoiceObj
      });
    }

    // Live Mongo
    const payment = await Payment.create({
      booking: bookingId,
      customer: customer._id,
      amount,
      paymentMethod,
      transactionId,
      status: 'Success'
    });

    booking.paymentStatus = 'Completed';
    await booking.save();

    notificationService.createNotification({
      title: 'Payment Successful',
      message: `₹${amount.toLocaleString('en-IN')} received via ${paymentMethod} for Booking #${booking.bookingNumber}`,
      type: 'Payment Success'
    });

    res.json({
      success: true,
      message: 'Payment processed successfully!',
      transactionId,
      payment
    });
  } catch (err) {
    next(err);
  }
};

// @desc Get Payment Details
// @route GET /api/payments/:id
exports.getPaymentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (dbMemoryService.isInMemoryMode()) {
      const pays = dbMemoryService.getPayments();
      const p = pays.find(pay => pay._id === id || pay.transactionId === id || pay.booking === id);
      if (!p) {
        return res.status(404).json({ success: false, message: 'Payment record not found' });
      }
      return res.json({ success: true, payment: p });
    }

    const payment = await Payment.findById(id).populate('booking customer');
    res.json({ success: true, payment });
  } catch (err) {
    next(err);
  }
};
