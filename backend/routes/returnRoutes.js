const express = require('express');
const router = express.Router();
const { submitReturn, approveReturn } = require('../controllers/returnController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/submit', submitReturn);
router.post('/:bookingId/approve', authorize('owner'), approveReturn);

module.exports = router;
