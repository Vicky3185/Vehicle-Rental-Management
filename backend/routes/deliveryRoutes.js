const express = require('express');
const router = express.Router();
const { getDeliveries, getLiveTracking, updateDeliveryStatus } = require('../controllers/deliveryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getDeliveries);
router.get('/tracking/:bookingId', getLiveTracking);
router.patch('/:id/status', updateDeliveryStatus);

module.exports = router;
