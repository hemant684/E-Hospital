const express = require('express');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const Doctor = require('../models/Doctor');

const router = express.Router();

// Get all doctors
router.get('/', async (req, res) => {
  try {
    const doctors = await Doctor.find().populate('user');
    res.json(doctors);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get doctor by ID
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user');
    if (!doctor) return res.status(404).json({ msg: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Create doctor profile
router.post('/', auth, role(['doctor', 'admin']), async (req, res) => {
  try {
    const { specialization, experience, hospital, availability, rating } = req.body;
    const doctor = new Doctor({
      user: req.user.id,
      specialization,
      experience,
      hospital,
      availability,
      rating,
      patients: []
    });
    await doctor.save();
    res.json(doctor);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
