const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'doctor', 'nurse', 'admin'], default: 'patient' },
  phone: { type: String },
  address: { type: String },
  dateOfBirth: { type: Date },
  medicalHistory: [{ type: String }],
  profilePic: { type: String }, // URL or path to profile picture
  resetPasswordToken: { type: String },
  resetPasswordExpire: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', UserSchema);
