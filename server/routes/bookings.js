const express = require('express')
const router = express.Router()
const Booking = require('../models/Booking')
const Trek = require('../models/Trek')
const protect = require('../middleware/auth')

// POST /api/bookings — create a booking (protected)
router.post('/', protect, async (req, res) => {
  try {
    const { trekId, date, people } = req.body

    if (!trekId || !date || !people)
      return res.status(400).json({ message: 'All fields are required' })

    const trek = await Trek.findById(trekId)
    if (!trek) return res.status(404).json({ message: 'Trek not found' })

    const totalAmount = trek.fees * Number(people)

    const booking = await Booking.create({
      user: req.userId,
      trek: trekId,
      date: new Date(date),
      people: Number(people),
      totalAmount,
    })

    await booking.populate('trek', 'destTitle location feesDisplay imgKey')

    res.status(201).json(booking)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/bookings/my — get logged-in user's bookings (protected)
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.userId })
      .populate('trek', 'destTitle location feesDisplay imgKey grade duration')
      .sort({ createdAt: -1 })

    res.json(bookings)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /api/bookings/:id — cancel a booking (protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.userId })
    if (!booking) return res.status(404).json({ message: 'Booking not found' })

    booking.status = 'cancelled'
    await booking.save()

    res.json({ message: 'Booking cancelled' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
