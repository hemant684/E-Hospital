const express = require('express');
const Medicine = require('../models/Medicine');

const router = express.Router();

// Get all medicines
router.get('/', async (req, res) => {
  try {
    const medicines = await Medicine.find();
    res.json(medicines);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get medicine by ID
router.get('/:id', async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ msg: 'Medicine not found' });
    res.json(medicine);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Create medicine (admin only)
router.post('/', async (req, res) => {
  const { name, description, price, stock, category, manufacturer, expiryDate } = req.body;
  try {
    const medicine = new Medicine({
      name,
      description,
      price,
      stock,
      category,
      manufacturer,
      expiryDate,
    });
    await medicine.save();
    res.json(medicine);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
