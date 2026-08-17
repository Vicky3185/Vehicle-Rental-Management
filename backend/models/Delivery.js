const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  deliveryPersonName: {
    type: String,
    default: 'Vikram Singh (Staff ID: DS-104)'
  },
  deliveryPersonPhone: {
    type: String,
    default: '+91 98112 34567'
  },
  customerName: {
    type: String,
    required: true
  },
  customerPhone: {
    type: String,
    required: true
  },
  customerAddress: {
    type: String,
    required: true
  },
  pickupLocation: {
    type: String,
    default: 'DriveIndia Connaught Place Hub, Delhi'
  },
  pickupCoords: {
    lat: { type: Number, default: 28.6315 },
    lng: { type: Number, default: 77.2167 }
  },
  currentCoords: {
    lat: { type: Number, default: 28.6250 },
    lng: { type: Number, default: 77.2100 }
  },
  dropCoords: {
    lat: { type: Number, default: 28.5355 },
    lng: { type: Number, default: 77.3910 }
  },
  deliveryStatus: {
    type: String,
    enum: ['Assigned', 'Picked Up', 'In Transit', 'Delivered'],
    default: 'In Transit'
  },
  estimatedArrivalTime: {
    type: String,
    default: '25 Mins'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Delivery', deliverySchema);
