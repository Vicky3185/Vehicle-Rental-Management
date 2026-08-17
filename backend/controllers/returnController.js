const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const LateCharge = require('../models/LateCharge');
const dbMemoryService = require('../services/dbMemoryService');
const { calculateLateFee } = require('../utils/helpers');
const notificationService = require('../notifications/notificationService');

// @desc Submit Vehicle Return Request & Calculate Inspection/Late Fee
// @route POST /api/returns/submit
exports.submitReturn = async (req, res, next) => {
  try {
    const { bookingId, actualReturnDate, damageNotes = 'None', inspectionPassed = true } = req.body;

    let booking, vehicle;
    if (dbMemoryService.isInMemoryMode()) {
      booking = dbMemoryService.getBookingById(bookingId);
      if (booking) {
        vehicle = dbMemoryService.getVehicleById(typeof booking.vehicle === 'string' ? booking.vehicle : booking.vehicle._id);
      }
    } else {
      booking = await Booking.findById(bookingId).populate('vehicle');
      vehicle = booking ? booking.vehicle : null;
    }

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking reference not found' });
    }

    const returnDateStr = actualReturnDate || new Date().toISOString().split('T')[0];
    const dailyPrice = booking.pricePerDay || (vehicle ? vehicle.pricePerDay : 2000);

    const { lateHours, lateFee } = calculateLateFee(booking.returnDate, returnDateStr, dailyPrice);
    const isLate = lateFee > 0;

    const returnStatus = isLate ? 'Late Returned' : 'Returned';

    if (dbMemoryService.isInMemoryMode()) {
      dbMemoryService.updateBooking(bookingId, {
        actualReturnDate: returnDateStr,
        lateCharge: lateFee,
        bookingStatus: 'Pending Return' // Pending owner final approval
      });

      const lateRecord = {
        _id: 'lc_' + Date.now(),
        booking: bookingId,
        scheduledReturnDate: booking.returnDate,
        actualReturnDate: returnDateStr,
        lateHours,
        lateFee,
        damageNotes,
        inspectionPassed,
        paymentStatus: lateFee > 0 ? 'Pending' : 'Paid',
        ownerApproved: false
      };
      dbMemoryService.addLateCharge(lateRecord);

      notificationService.createNotification({
        title: isLate ? 'Vehicle Return Request (Late)' : 'Vehicle Return Request',
        message: `Return request submitted for Booking #${booking.bookingNumber}. Late Fine: ₹${lateFee}. Inspection: ${inspectionPassed ? 'Passed' : 'Damage Flagged'}.`,
        type: isLate ? 'Late Return' : 'Vehicle Returned'
      });

      return res.json({
        success: true,
        message: 'Return request submitted. Awaiting Owner Inspection & Approval.',
        returnSummary: {
          bookingNumber: booking.bookingNumber,
          scheduledReturnDate: booking.returnDate,
          actualReturnDate: returnDateStr,
          lateHours,
          lateFee,
          damageNotes,
          inspectionPassed,
          bookingStatus: returnStatus
        }
      });
    }

    // Mongo Mode
    booking.actualReturnDate = returnDateStr;
    booking.lateCharge = lateFee;
    booking.bookingStatus = 'Pending Return';
    await booking.save();

    const lateRecord = await LateCharge.create({
      booking: bookingId,
      scheduledReturnDate: booking.returnDate,
      actualReturnDate: returnDateStr,
      lateHours,
      lateFee,
      damageNotes,
      inspectionPassed,
      paymentStatus: lateFee > 0 ? 'Pending' : 'Paid',
      ownerApproved: false
    });

    notificationService.createNotification({
      title: isLate ? 'Vehicle Return Request (Late)' : 'Vehicle Return Request',
      message: `Return request submitted for Booking #${booking.bookingNumber}. Late Fine: ₹${lateFee}. Inspection: ${inspectionPassed ? 'Passed' : 'Damage Flagged'}.`,
      type: isLate ? 'Late Return' : 'Vehicle Returned'
    });

    res.json({
      success: true,
      message: 'Return request submitted. Awaiting Owner Inspection & Approval.',
      returnSummary: lateRecord
    });
  } catch (err) {
    next(err);
  }
};

// @desc Owner Approve Vehicle Return
// @route POST /api/returns/:bookingId/approve
exports.approveReturn = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    let booking;
    if (dbMemoryService.isInMemoryMode()) {
      booking = dbMemoryService.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found' });
      }

      const finalStatus = booking.lateCharge > 0 ? 'Late Returned' : 'Returned';
      dbMemoryService.updateBooking(bookingId, { bookingStatus: finalStatus });
      dbMemoryService.updateVehicle(typeof booking.vehicle === 'string' ? booking.vehicle : booking.vehicle._id, { availabilityStatus: 'Available' });

      notificationService.createNotification({
        title: 'Return Approved & Finalized',
        message: `Owner approved vehicle return for Booking #${booking.bookingNumber}. Vehicle is now marked Available.`,
        type: 'Vehicle Returned'
      });

      return res.json({
        success: true,
        message: `Return approved! Booking marked as ${finalStatus} and vehicle restored to available catalog.`
      });
    }

    booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const finalStatus = booking.lateCharge > 0 ? 'Late Returned' : 'Returned';
    booking.bookingStatus = finalStatus;
    await booking.save();

    await Vehicle.findByIdAndUpdate(booking.vehicle, { availabilityStatus: 'Available' });

    notificationService.createNotification({
      title: 'Return Approved & Finalized',
      message: `Owner approved vehicle return for Booking #${booking.bookingNumber}. Vehicle is now marked Available.`,
      type: 'Vehicle Returned'
    });

    res.json({
      success: true,
      message: `Return approved! Booking marked as ${finalStatus} and vehicle restored to available catalog.`
    });
  } catch (err) {
    next(err);
  }
};
