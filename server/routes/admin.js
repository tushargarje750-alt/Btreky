const express = require('express')
const router = express.Router()
const Trek = require('../models/Trek')
const User = require('../models/User')
const Booking = require('../models/Booking')
const protect = require('../middleware/auth')
const adminAuth = require('../middleware/adminAuth')

const guard = [protect, adminAuth]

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
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/admin/treks
router.get('/treks', guard, async (req, res) => {
  try {
    const treks = await Trek.find().sort({ destTitle: 1 })
    res.json(treks)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/admin/treks
router.post('/treks', guard, async (req, res) => {
  try {
    const trek = await Trek.create(req.body)
    res.status(201).json(trek)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/admin/treks/:id
router.put('/treks/:id', guard, async (req, res) => {
  try {
    const trek = await Trek.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!trek) return res.status(404).json({ message: 'Trek not found' })
    res.json(trek)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/admin/treks/:id
router.delete('/treks/:id', guard, async (req, res) => {
  try {
    const trek = await Trek.findByIdAndDelete(req.params.id)
    if (!trek) return res.status(404).json({ message: 'Trek not found' })
    res.json({ message: 'Trek deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
