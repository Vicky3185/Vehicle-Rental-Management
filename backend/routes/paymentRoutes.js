const express = require('express');
const router = express.Router();
const { processPayment, getPaymentById } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/process', processPayment);
router.get('/:id', getPaymentById);

module.exports = router;
