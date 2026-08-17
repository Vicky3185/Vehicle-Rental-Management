const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientRole: {
    type: String,
    enum: ['owner', 'customer', 'delivery', 'all'],
    default: 'owner'
  },
  recipientId: {
    type: String,
    default: 'owner'
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: [
      'New Booking',
      'Vehicle Returned',
      'Late Return',
      'Payment Success',
      'Payment Failed',
      'New Review',
      'Profile Updated',
      'System Alert'
    ],
    default: 'New Booking'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  metadata: {
    type: Object,
    default: {}
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);
