const express = require('express');
const auth = require('../middleware/auth');
const MedicineOrder = require('../models/MedicineOrder');
const Pharmacy = require('../models/Pharmacy');
const DeliveryBoy = require('../models/DeliveryBoy');

const router = express.Router();

// Get user's medicine orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await MedicineOrder.find({ patient: req.user.id })
      .populate('pharmacy')
      .populate('medicines.medicine')
      .populate('deliveryBoy');
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Create medicine order
router.post('/', auth, async (req, res) => {
  const { pharmacy, medicines, deliveryAddress, notes } = req.body;
  try {
    // Calculate total
    const pharmacyData = await Pharmacy.findById(pharmacy);
    let totalAmount = 0;
    const orderMedicines = medicines.map(item => {
      const med = pharmacyData.medicines.find(m => m.medicine.toString() === item.medicine);
      if (!med || med.stock < item.quantity) {
        throw new Error('Medicine not available or insufficient stock');
      }
      totalAmount += med.price * item.quantity;
      return {
        medicine: item.medicine,
        quantity: item.quantity,
        price: med.price,
      };
    });

    const order = new MedicineOrder({
      patient: req.user.id,
      pharmacy,
      medicines: orderMedicines,
      totalAmount,
      deliveryAddress,
      notes,
    });
    await order.save();

    // Assign delivery boy (simple logic: first available)
    const deliveryBoy = await DeliveryBoy.findOne({ status: 'available' });
    if (deliveryBoy) {
      order.deliveryBoy = deliveryBoy._id;
      order.status = 'confirmed';
      deliveryBoy.status = 'busy';
      await order.save();
      await deliveryBoy.save();
    }

    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update order status (for delivery boy or admin)
router.put('/:id', auth, async (req, res) => {
  const { status, deliveryDate } = req.body;
  try {
    const order = await MedicineOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ msg: 'Order not found' });

    order.status = status;
    if (deliveryDate) order.deliveryDate = deliveryDate;
    if (status === 'delivered') {
      const deliveryBoy = await DeliveryBoy.findById(order.deliveryBoy);
      if (deliveryBoy) {
        deliveryBoy.status = 'available';
        deliveryBoy.totalDeliveries += 1;
        await deliveryBoy.save();
      }
    }
    await order.save();
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
