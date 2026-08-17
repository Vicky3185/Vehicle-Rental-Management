const mongoose = require('mongoose');

const ownerSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Owner email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
  role: {
    type: String,
    default: 'owner'
  },
  companyName: {
    type: String,
    default: 'DriveIndia Rentals Ltd.'
  },
  companyLogo: {
    type: String,
    default: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=300&auto=format&fit=crop&q=80'
  },
  ownerName: {
    type: String,
    default: 'Rajesh Sharma'
  },
  phoneNumber: {
    type: String,
    default: '+91 98765 43210'
  },
  officeAddress: {
    type: String,
    default: '124, Connaught Place, Inner Circle, New Delhi, India 110001'
  },
  googleMapLocation: {
    type: String,
    default: 'https://maps.google.com/?q=28.6315,77.2167'
  },
  latitude: {
    type: Number,
    default: 28.6315
  },
  longitude: {
    type: Number,
    default: 77.2167
  },
  businessTiming: {
    type: String,
    default: 'Mon - Sun: 08:00 AM - 10:00 PM'
  },
  gstNumber: {
    type: String,
    default: '07AAAAA0000A1Z5'
  },
  companyDescription: {
    type: String,
    default: 'Premier Indian vehicle rental management platform offering premium cars, SUVs, bikes, and luxury transport options across major cities.'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Owner', ownerSchema);
