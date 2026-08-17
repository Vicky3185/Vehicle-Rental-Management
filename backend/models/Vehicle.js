const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vehicle name is required'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Vehicle brand is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Cars', 'Bikes', 'Bus', 'Trucks'],
    },
    subcategory: {
      type: String,
      required: [true, 'Subcategory is required'],
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Price per day is required'],
      min: 0,
    },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid'],
      default: 'Petrol',
    },
    transmission: {
      type: String,
      enum: ['Manual', 'Automatic'],
      default: 'Manual',
    },
    mileage: {
      type: String,
      default: '15 kmpl',
    },
    seats: {
      type: Number,
      default: 5,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      required: [true, 'Vehicle image URL is required'],
    },
    description: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 4.8,
    },
    trips: {
      type: Number,
      default: 12,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
