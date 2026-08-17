const express = require('express');
const router = express.Router();
const { getDashboardMetrics, getOwnerProfile, updateOwnerProfile } = require('../controllers/ownerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.get('/dashboard', authorize('owner'), getDashboardMetrics);
router.get('/profile', getOwnerProfile);
router.put('/profile', authorize('owner'), upload.single('companyLogo'), updateOwnerProfile);

module.exports = router;
