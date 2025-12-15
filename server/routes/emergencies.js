const express = require('express');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const Emergency = require('../models/Emergency');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const DeliveryBoy = require('../models/DeliveryBoy');

const router = express.Router();

// Public routes - no authentication required
// Get emergency services
router.get('/services', (req, res) => {
  const services = [
    {
      id: 1,
      name: 'Ambulance Service',
      type: 'ambulance',
      description: 'Immediate ambulance dispatch',
      contact: '911',
      available: true
    },
    {
      id: 2,
      name: 'Emergency Doctor',
      type: 'doctor',
      description: '24/7 emergency physician consultation',
      contact: '+1-800-EMERGENCY',
      available: true
    },
    {
      id: 3,
      name: 'Emergency Pharmacy',
      type: 'pharmacy',
      description: '24/7 pharmacy services',
      contact: '+1-800-PHARMACY',
      available: true
    }
  ];
  res.json(services);
});

// Get nearby emergency services
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, type } = req.query;

    // Mock nearby services - in real app, use Google Maps API or similar
    const nearbyServices = [
      {
        id: 1,
        name: 'City General Hospital',
        type: 'hospital',
        distance: '2.3 km',
        address: '123 Main St, City',
        phone: '+1-555-0123',
        coordinates: { lat: 40.7128, lng: -74.0060 }
      },
      {
        id: 2,
        name: 'Emergency Clinic Downtown',
        type: 'clinic',
        distance: '1.8 km',
        address: '456 Health Ave, City',
        phone: '+1-555-0456',
        coordinates: { lat: 40.7282, lng: -73.7949 }
      },
      {
        id: 3,
        name: '24/7 Pharmacy',
        type: 'pharmacy',
        distance: '0.9 km',
        address: '789 Care Blvd, City',
        phone: '+1-555-0789',
        coordinates: { lat: 40.7505, lng: -73.9934 }
      }
    ];

    res.json(nearbyServices);
  } catch (error) {
    console.error('Nearby services error:', error);
    res.status(500).json({ message: 'Failed to fetch nearby services' });
  }
});

// Get emergency contacts
router.get('/contacts', (req, res) => {
  const contacts = [
    {
      id: 1,
      name: 'Emergency Services',
      number: '911',
      type: 'emergency',
      description: 'For life-threatening emergencies'
    },
    {
      id: 2,
      name: 'Poison Control',
      number: '1-800-222-1222',
      type: 'poison',
      description: 'For poisoning emergencies'
    },
    {
      id: 3,
      name: 'Mental Health Crisis',
      number: '988',
      type: 'mental-health',
      description: 'For mental health emergencies'
    },
    {
      id: 4,
      name: 'Domestic Violence Hotline',
      number: '1-800-799-7233',
      type: 'domestic-violence',
      description: 'For domestic violence support'
    }
  ];
  res.json(contacts);
});

// Get emergency guidelines
router.get('/guidelines', (req, res) => {
  const guidelines = [
    {
      id: 1,
      condition: 'Heart Attack',
      symptoms: ['Chest pain', 'Shortness of breath', 'Nausea'],
      actions: [
        'Call emergency services immediately',
        'Chew aspirin if available (unless allergic)',
        'Stay calm and rest'
      ],
      priority: 'high'
    },
    {
      id: 2,
      condition: 'Stroke',
      symptoms: ['Sudden numbness', 'Confusion', 'Trouble speaking'],
      actions: [
        'Note the time symptoms started',
        'Call emergency services',
        'Do not give food or drink'
      ],
      priority: 'high'
    },
    {
      id: 3,
      condition: 'Severe Bleeding',
      symptoms: ['Heavy bleeding', 'Bleeding won\'t stop'],
      actions: [
        'Apply direct pressure',
        'Elevate the wound',
        'Call emergency services'
      ],
      priority: 'high'
    }
  ];
  res.json(guidelines);
});

// Send emergency alert (requires auth)
router.post('/alert', auth, async (req, res) => {
  try {
    const { type, location, description, severity } = req.body;

    const emergency = new Emergency({
      patient: req.user.id,
      location,
      emergencyType: type,
      description,
      severity: severity || 'high'
    });

    await emergency.save();

    // Emit real-time alert to doctors and admins
    const io = req.app.get('io');
    io.to('admin').emit('emergency-alert', {
      emergency: emergency,
      patient: await User.findById(req.user.id).select('name email phone')
    });
    // Also emit to all doctors
    io.emit('emergency-alert', {
      emergency: emergency,
      patient: await User.findById(req.user.id).select('name email phone')
    });

    res.json({
      success: true,
      message: 'Emergency alert sent successfully',
      alertId: emergency._id,
      estimatedResponseTime: '8-12 minutes'
    });
  } catch (error) {
    console.error('Emergency alert error:', error);
    res.status(500).json({ message: 'Failed to send emergency alert' });
  }
});

// Create emergency request
router.post('/', auth, role(['patient']), async (req, res) => {
  try {
    const { location, emergencyType, description, severity } = req.body;

    const emergency = new Emergency({
      patient: req.user.id,
      location,
      emergencyType,
      description,
      severity: severity || 'medium'
    });

    await emergency.save();

    // Emit real-time alert to doctors and admins
    const io = req.app.get('io');
    io.to('admin').emit('emergency-alert', {
      emergency: emergency,
      patient: await User.findById(req.user.id).select('name email phone')
    });
    // Also emit to all doctors
    io.emit('emergency-alert', {
      emergency: emergency,
      patient: await User.findById(req.user.id).select('name email phone')
    });

    res.json(emergency);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get all emergencies (for admin/doctor)
router.get('/', auth, role(['doctor', 'admin']), async (req, res) => {
  try {
    const emergencies = await Emergency.find()
      .populate('patient', 'name email phone')
      .populate('assignedDoctor', 'specialization')
      .populate('assignedResponder', 'name')
      .sort({ createdAt: -1 });
    res.json(emergencies);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get patient's emergencies
router.get('/my', auth, role(['patient']), async (req, res) => {
  try {
    const emergencies = await Emergency.find({ patient: req.user.id })
      .populate('assignedDoctor', 'specialization')
      .populate('assignedResponder', 'name')
      .sort({ createdAt: -1 });
    res.json(emergencies);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Assign doctor/responder to emergency
router.put('/:id/assign', auth, role(['admin']), async (req, res) => {
  try {
    const { assignedDoctor, assignedResponder } = req.body;
    const emergency = await Emergency.findById(req.params.id);

    if (!emergency) return res.status(404).json({ msg: 'Emergency not found' });

    emergency.assignedDoctor = assignedDoctor;
    emergency.assignedResponder = assignedResponder;
    emergency.status = 'assigned';
    emergency.responseTime = new Date();

    await emergency.save();

    // Notify assigned doctor
    const io = req.app.get('io');
    io.to(`doctor-${assignedDoctor}`).emit('emergency-assigned', emergency);

    res.json(emergency);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update emergency status
router.put('/:id/status', auth, role(['doctor', 'admin']), async (req, res) => {
  try {
    const { status, notes } = req.body;
    const emergency = await Emergency.findById(req.params.id);

    if (!emergency) return res.status(404).json({ msg: 'Emergency not found' });

    emergency.status = status;
    if (notes) emergency.notes = notes;
    if (status === 'resolved') emergency.resolutionTime = new Date();

    await emergency.save();

    res.json(emergency);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get emergency by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id)
      .populate('patient', 'name email phone')
      .populate('assignedDoctor', 'specialization')
      .populate('assignedResponder', 'name');

    if (!emergency) return res.status(404).json({ msg: 'Emergency not found' });

    // Check if user has permission
    if (req.user.role === 'patient' && emergency.patient.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Access denied' });
    }

    res.json(emergency);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
