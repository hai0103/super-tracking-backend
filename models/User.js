const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    default: ''
  },
  settings: {
    themeMode: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system'
    }
  },
  trackingHistory: [{
    trackingNumber: String,
    carrier: String,
    trackingData: mongoose.Schema.Types.Mixed,
    searchedAt: Date
  }],
  watchedPackages: [{
    trackingNumber: String,
    carrier: String,
    trackingData: mongoose.Schema.Types.Mixed,
    addedAt: Date
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);

