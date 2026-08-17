const express = require('express');
const router = express.Router();
const {
  createBooking,
  calculateRent,
  getUserBookings,
  getBookingById,
  cancelBooking,
  payBooking,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/calculate', calculateRent);

router.route('/')
  .post(protect, createBooking);

router.get('/my-bookings', protect, getUserBookings);

router.route('/:id')
  .get(protect, getBookingById);

router.post('/:id/pay', protect, payBooking);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;
