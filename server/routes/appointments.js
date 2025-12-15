const express = require('express');
const auth = require('../middleware/auth');
const Appointment = require('../models/Appointment');

const router = express.Router();

// Get all appointments for user
router.get('/', auth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user.id }).populate({ path: 'doctor', populate: { path: 'user' } });
    res.json(appointments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Book appointment
router.post('/', auth, async (req, res) => {
  const { doctor, date, time, reason } = req.body;
  try {
    const appointment = new Appointment({
      patient: req.user.id,
      doctor,
      date,
      time,
      reason,
    });
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update appointment status
router.put('/:id', auth, async (req, res) => {
  const { status } = req.body;
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

    appointment.status = status;
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
