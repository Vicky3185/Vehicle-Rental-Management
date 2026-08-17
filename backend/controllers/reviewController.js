const Review = require('../models/Review');
const Vehicle = require('../models/Vehicle');
const dbMemoryService = require('../services/dbMemoryService');
const notificationService = require('../notifications/notificationService');

// @desc Submit Rating & Review
// @route POST /api/reviews
exports.createReview = async (req, res, next) => {
  try {
    const { vehicleId, rating, reviewText } = req.body;
    const customer = req.user;

    const numRating = Number(rating);
    if (numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5 stars' });
    }

    const reviewData = {
      vehicle: vehicleId,
      customer: customer._id,
      customerName: customer.name,
      rating: numRating,
      reviewText,
      date: new Date().toISOString().split('T')[0]
    };

    if (dbMemoryService.isInMemoryMode()) {
      reviewData._id = 'rev_' + Date.now();
      dbMemoryService.addReview(reviewData);

      // Re-calculate Vehicle Rating
      const vehicleReviews = dbMemoryService.getReviews(vehicleId);
      const avgRating = (vehicleReviews.reduce((sum, r) => sum + r.rating, 0) / vehicleReviews.length).toFixed(1);
      dbMemoryService.updateVehicle(vehicleId, {
        rating: Number(avgRating),
        totalReviews: vehicleReviews.length
      });

      notificationService.createNotification({
        title: 'New Customer Review',
        message: `${customer.name} rated a vehicle ${numRating} Stars: "${reviewText.substring(0, 40)}..."`,
        type: 'New Review'
      });

      return res.status(201).json({
        success: true,
        message: 'Thank you for your rating & review!',
        review: reviewData
      });
    }

    // Mongo Mode
    const review = await Review.create(reviewData);
    const allVehicleReviews = await Review.find({ vehicle: vehicleId });
    const avgRating = (allVehicleReviews.reduce((sum, r) => sum + r.rating, 0) / allVehicleReviews.length).toFixed(1);

    await Vehicle.findByIdAndUpdate(vehicleId, {
      rating: Number(avgRating),
      totalReviews: allVehicleReviews.length
    });

    notificationService.createNotification({
      title: 'New Customer Review',
      message: `${customer.name} rated a vehicle ${numRating} Stars: "${reviewText.substring(0, 40)}..."`,
      type: 'New Review'
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your rating & review!',
      review
    });
  } catch (err) {
    next(err);
  }
};

// @desc Get Reviews For Vehicle Or All
// @route GET /api/reviews
exports.getReviews = async (req, res, next) => {
  try {
    const { vehicleId } = req.query;

    if (dbMemoryService.isInMemoryMode()) {
      const reviews = dbMemoryService.getReviews(vehicleId);
      return res.json({
        success: true,
        count: reviews.length,
        reviews
      });
    }

    const query = vehicleId ? { vehicle: vehicleId } : {};
    const reviews = await Review.find(query).populate('customer vehicle').sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (err) {
    next(err);
  }
};
