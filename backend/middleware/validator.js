const { check, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    });
  }
  next();
};

const registerValidation = [
  check('name', 'Name is required').notEmpty().trim(),
  check('email', 'Please include a valid email address').isEmail().normalizeEmail(),
  check('password', 'Password must be at least 6 characters long').isLength({ min: 6 }),
  handleValidationErrors
];

const loginValidation = [
  check('email', 'Please include a valid email address').isEmail().normalizeEmail(),
  check('password', 'Password is required').exists(),
  handleValidationErrors
];

const vehicleValidation = [
  check('name', 'Vehicle name is required').notEmpty().trim(),
  check('category', 'Valid vehicle category is required').notEmpty(),
  check('pricePerDay', 'Price per day must be a positive number').isNumeric(),
  handleValidationErrors
];

const bookingValidation = [
  check('vehicleId', 'Vehicle ID is required').notEmpty(),
  check('pickupDate', 'Pickup date is required').notEmpty(),
  check('returnDate', 'Return date is required').notEmpty(),
  handleValidationErrors
];

module.exports = {
  registerValidation,
  loginValidation,
  vehicleValidation,
  bookingValidation,
  handleValidationErrors
};
