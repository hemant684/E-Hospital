const express = require('express');
const Pharmacy = require('../models/Pharmacy');

const router = express.Router();

// Get all pharmacies
router.get('/', async (req, res) => {
  try {
    const pharmacies = await Pharmacy.find().populate('medicines.medicine');
    res.json(pharmacies);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get pharmacy by ID
router.get('/:id', async (req, res) => {
  try {
    const pharmacy = await Pharmacy.findById(req.params.id).populate('medicines.medicine');
    if (!pharmacy) return res.status(404).json({ msg: 'Pharmacy not found' });
    res.json(pharmacy);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Add pharmacy (admin only, but for now public)
router.post('/', async (req, res) => {
  const { name, address, location, phone, medicines } = req.body;
  try {
    const pharmacy = new Pharmacy({
      name,
      address,
      location,
      phone,
      medicines,
    });
    await pharmacy.save();
    res.json(pharmacy);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
