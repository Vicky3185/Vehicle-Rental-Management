const mongoose = require('mongoose');

const lateChargeSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  scheduledReturnDate: {
    type: String,
    required: true
  },
  actualReturnDate: {
    type: String,
    required: true
  },
  lateHours: {
    type: Number,
    default: 0
  },
  lateFee: {
    type: Number,
    default: 0
  },
  damageNotes: {
    type: String,
    default: 'None'
  },
  inspectionPassed: {
    type: Boolean,
    default: true
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid'],
    default: 'Pending'
  },
  ownerApproved: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('LateCharge', lateChargeSchema);
