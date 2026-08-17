const path = require('path');

module.exports = {
  port: process.env.PORT || 5000,
  env: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/vehicle_rental_db',
  jwtSecret: process.env.JWT_SECRET || 'driveindia_super_secure_jwt_secret_key_2026_x99!',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  uploadDir: path.join(__dirname, '../uploads'),
  categories: [
    'Bike',
    'Scooter',
    'Car',
    'SUV',
    'Passenger Van',
    'Mini Bus',
    'Bus',
    'Pickup',
    'Truck'
  ],
  fuelTypes: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'],
  transmissions: ['Manual', 'Automatic'],
  roles: ['owner', 'customer', 'delivery']
};
