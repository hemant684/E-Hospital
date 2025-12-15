const mongoose = require('mongoose');

const EmergencySchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String }
  },
  emergencyType: { type: String, enum: ['medical', 'accident', 'heart_attack', 'stroke', 'breathing', 'other'], required: true },
  description: { type: String, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['pending', 'assigned', 'in_progress', 'resolved', 'cancelled'], default: 'pending' },
  assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  assignedResponder: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryBoy' }, // or create Responder model
  responseTime: { type: Date },
  resolutionTime: { type: Date },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Emergency', EmergencySchema);
