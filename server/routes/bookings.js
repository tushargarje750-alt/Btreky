const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Trek = require('../models/Trek')
const protect = require('../middleware/auth')
const validateId = require('../middleware/validateId')

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// Today's date as YYYY-MM-DD in UTC, allowing one day of slack so a user
// ahead of UTC (e.g. India after midnight) can still book "today".
const earliestBookableDate = () => {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000)
  return d.toISOString().slice(0, 10)
}

// POST /api/bookings — create a booking (protected)
router.post('/', protect, async (req, res) => {
  try {
    const { trekId, date, people } = req.body

    if (!trekId || !date || people === undefined || people === '')
      return res.status(400).json({ message: 'All fields are required' })

    if (!mongoose.isValidObjectId(trekId))
      return res.status(404).json({ message: 'Trek not found' })

    if (typeof date !== 'string' || !DATE_PATTERN.test(date) || Number.isNaN(Date.parse(date)))
      return res.status(400).json({ message: 'Please pick a valid trek date' })

    if (date < earliestBookableDate())
      return res.status(400).json({ message: 'Trek date cannot be in the past' })

    const groupSize = Number(people)
    if (!Number.isInteger(groupSize) || groupSize < 1 || groupSize > 20)
      return res.status(400).json({ message: 'Number of people must be a whole number from 1 to 20' })

    const trek = await Trek.findById(trekId)
    if (!trek) return res.status(404).json({ message: 'Trek not found' })

    const booking = await Booking.create({
      user: req.userId,
      trek: trekId,
      date: new Date(date),
      people: groupSize,
      totalAmount: trek.fees * groupSize,
    })

    await booking.populate('trek', 'destTitle location feesDisplay imgKey')

    res.status(201).json(booking)
  } catch (err) {
    console.error('Create booking error:', err)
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
    console.error('List bookings error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /api/bookings/:id — cancel an upcoming booking (protected)
router.delete('/:id', protect, validateId(), async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.userId })
    if (!booking) return res.status(404).json({ message: 'Booking not found' })

    if (booking.status === 'cancelled')
      return res.status(400).json({ message: 'This booking is already cancelled' })

    if (booking.date.toISOString().slice(0, 10) < earliestBookableDate())
      return res.status(400).json({ message: 'Past bookings cannot be cancelled' })

    booking.status = 'cancelled'
    await booking.save()

    res.json({ message: 'Booking cancelled', booking })
  } catch (err) {
    console.error('Cancel booking error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
