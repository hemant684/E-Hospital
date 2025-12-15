const express = require('express');
const auth = require('../middleware/auth');
const DeliveryBoy = require('../models/DeliveryBoy');
const MedicineOrder = require('../models/MedicineOrder');

const router = express.Router();

// Get all delivery boys
router.get('/', async (req, res) => {
  try {
    const deliveryBoys = await DeliveryBoy.find().populate('user');
    res.json(deliveryBoys);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get delivery boy's orders
router.get('/orders', auth, async (req, res) => {
  try {
    const deliveryBoy = await DeliveryBoy.findOne({ user: req.user.id });
    if (!deliveryBoy) return res.status(404).json({ msg: 'Delivery boy not found' });

    const orders = await MedicineOrder.find({ deliveryBoy: deliveryBoy._id })
      .populate('patient')
      .populate('pharmacy')
      .populate('medicines.medicine');
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update delivery boy location
router.put('/location', auth, async (req, res) => {
  const { lat, lng } = req.body;
  try {
    const deliveryBoy = await DeliveryBoy.findOne({ user: req.user.id });
    if (!deliveryBoy) return res.status(404).json({ msg: 'Delivery boy not found' });

    deliveryBoy.location = { lat, lng };
    await deliveryBoy.save();
    res.json(deliveryBoy);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Add delivery boy
router.post('/', async (req, res) => {
  const { user, vehicle, licenseNumber, phone } = req.body;
  try {
    const deliveryBoy = new DeliveryBoy({
      user,
      vehicle,
      licenseNumber,
      phone,
    });
    await deliveryBoy.save();
    res.json(deliveryBoy);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
