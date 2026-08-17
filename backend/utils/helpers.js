/**
 * Generates unique Booking Number e.g. BK-2026-84920
 */
const generateBookingNo = () => {
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  const year = new Date().getFullYear();
  return `BK-${year}-${randomDigits}`;
};

/**
 * Generates unique Invoice Number e.g. INV-2026-1049
 */
const generateInvoiceNo = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  return `INV-${year}-${randomDigits}`;
};

/**
 * Calculates total rental days between pickup and return dates
 */
const calculateRentalDays = (pickupDateStr, returnDateStr) => {
  const pickup = new Date(pickupDateStr);
  const ret = new Date(returnDateStr);
  const diffTime = Math.abs(ret - pickup);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 1;
};

/**
 * Calculates estimated late charges if return is delayed
 * @param {string} scheduledReturnDate 
 * @param {string} actualReturnDate 
 * @param {number} dailyPrice 
 * @returns {object} { lateHours, lateDays, lateFee }
 */
const calculateLateFee = (scheduledReturnDate, actualReturnDate, dailyPrice) => {
  const scheduled = new Date(scheduledReturnDate);
  const actual = new Date(actualReturnDate);

  if (actual <= scheduled) {
    return { lateHours: 0, lateDays: 0, lateFee: 0 };
  }

  const diffMs = actual - scheduled;
  const lateHours = Math.ceil(diffMs / (1000 * 60 * 60));
  const lateDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
  // Late fee multiplier: 1.5x hourly rate (dailyPrice / 24 * 1.5 * hours) or minimum half-day rate
  const hourlyRate = (dailyPrice / 24) * 1.5;
  const lateFee = Math.round(lateHours * hourlyRate);

  return { lateHours, lateDays, lateFee };
};

module.exports = {
  generateBookingNo,
  generateInvoiceNo,
  calculateRentalDays,
  calculateLateFee
};
