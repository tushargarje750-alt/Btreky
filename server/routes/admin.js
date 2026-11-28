const express = require('express')
const router = express.Router()
const Trek = require('../models/Trek')
const User = require('../models/User')
const Booking = require('../models/Booking')
const protect = require('../middleware/auth')
const adminAuth = require('../middleware/adminAuth')
const validateId = require('../middleware/validateId')

const guard = [protect, adminAuth]

const TREK_FIELDS = [
  'imgKey', 'destTitle', 'location', 'grade', 'fees', 'feesDisplay',
  'duration', 'maxAltitude', 'bestSeason', 'description', 'highlights', 'coordinates',
]

// Only copy known trek fields from the request body.
const pickTrekFields = body =>
  Object.fromEntries(TREK_FIELDS.filter(f => body[f] !== undefined).map(f => [f, body[f]]))

// Validation errors are safe and useful to show an admin; anything else is not.
const sendSaveError = (res, err) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message })
  }
  console.error('Admin trek save error:', err)
  res.status(500).json({ message: 'Server error' })
}

// GET /api/admin/stats
router.get('/stats', guard, async (req, res) => {
  try {
    const [trekCount, userCount, bookingCount, recentBookings] = await Promise.all([
      Trek.countDocuments(),
      User.countDocuments(),
      Booking.countDocuments(),
      Booking.find()
        .populate('user', 'name email')
        .populate('trek', 'destTitle')
        .sort({ createdAt: -1 })
        .limit(5),
    ])
    res.json({ trekCount, userCount, bookingCount, recentBookings })
  } catch (err) {
    console.error('Admin stats error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/admin/treks
router.get('/treks', guard, async (req, res) => {
  try {
    const treks = await Trek.find().sort({ destTitle: 1 })
    res.json(treks)
  } catch (err) {
    console.error('Admin list treks error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/admin/treks
router.post('/treks', guard, async (req, res) => {
  try {
    const trek = await Trek.create(pickTrekFields(req.body))
    res.status(201).json(trek)
  } catch (err) {
    sendSaveError(res, err)
  }
})

// PUT /api/admin/treks/:id
router.put('/treks/:id', guard, validateId(), async (req, res) => {
  try {
    const trek = await Trek.findByIdAndUpdate(req.params.id, pickTrekFields(req.body), {
      new: true,
      runValidators: true,
    })
    if (!trek) return res.status(404).json({ message: 'Trek not found' })
    res.json(trek)
  } catch (err) {
    sendSaveError(res, err)
  }
})

// DELETE /api/admin/treks/:id
router.delete('/treks/:id', guard, validateId(), async (req, res) => {
  try {
    const trek = await Trek.findByIdAndDelete(req.params.id)
    if (!trek) return res.status(404).json({ message: 'Trek not found' })
    res.json({ message: 'Trek deleted' })
  } catch (err) {
    console.error('Admin delete trek error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
