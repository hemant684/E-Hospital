const mongoose = require('mongoose');

const DeliveryBoySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  vehicle: {
    type: String, // e.g., 'bike', 'car'
    required: true,
  },
  licenseNumber: String,
  phone: String,
  location: {
    lat: Number,
    lng: Number,
  },
  status: {
    type: String,
    enum: ['available', 'busy', 'offline'],
    default: 'available',
  },
  rating: {
    type: Number,
    default: 5.0,
    min: 0,
    max: 5,
  },
  totalDeliveries: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('DeliveryBoy', DeliveryBoySchema);
