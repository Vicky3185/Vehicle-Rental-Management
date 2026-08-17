const { generateInvoiceNo } = require('../utils/helpers');

/**
 * Builds standard structured invoice dataset for PDF export or web presentation
 */
const buildInvoiceData = (booking, customer, vehicle, owner) => {
  const invoiceNo = generateInvoiceNo();
  const subTotal = Math.round(booking.estimatedCost * 0.82); // Exclude 18% GST
  const gstTax = booking.estimatedCost - subTotal;
  const lateCharge = booking.lateCharge || 0;
  const grandTotal = booking.estimatedCost + lateCharge;

  return {
    invoiceNo,
    issueDate: new Date().toISOString().split('T')[0],
    companyDetails: {
      name: owner?.companyName || 'DriveIndia Rentals Ltd.',
      address: owner?.officeAddress || '124, Connaught Place, Inner Circle, New Delhi',
      phone: owner?.phoneNumber || '+91 98765 43210',
      email: owner?.email || 'support@driveindia.com',
      gstin: owner?.gstNumber || '07AAAAA0000A1Z5'
    },
    customerDetails: {
      name: customer?.name || 'Customer',
      email: customer?.email || '',
      phone: customer?.phone || '',
      address: customer?.address || 'India'
    },
    bookingDetails: {
      bookingNo: booking.bookingNumber,
      vehicleName: vehicle?.name || 'Rental Vehicle',
      vehicleModel: vehicle?.model || '',
      registrationNumber: vehicle?.registrationNumber || 'DL 01 AB 1234',
      pickupDate: booking.pickupDate,
      pickupTime: booking.pickupTime,
      returnDate: booking.returnDate,
      returnTime: booking.returnTime,
      totalDays: booking.totalDays,
      pricePerDay: booking.pricePerDay
    },
    pricing: {
      subTotal,
      gstTax,
      lateCharge,
      grandTotal,
      paymentStatus: booking.paymentStatus || 'Completed'
    }
  };
};

module.exports = { buildInvoiceData };
