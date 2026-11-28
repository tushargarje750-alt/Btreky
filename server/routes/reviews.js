const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')
const Review = require('../models/Review')
const Booking = require('../models/Booking')
const protect = require('../middleware/auth')
const validateId = require('../middleware/validateId')
const { isNonEmptyString } = require('../utils/text')

// GET /api/reviews/trek/:trekId — all reviews for a trek with average rating
router.get('/trek/:trekId', validateId('trekId'), async (req, res) => {
  try {
    const reviews = await Review.find({ trek: req.params.trekId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })

    const avg = reviews.length
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null

    res.json({ reviews, averageRating: avg, totalReviews: reviews.length })
  } catch (err) {
    console.error('List reviews error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/reviews — create a review (protected, one per user per trek,
// only for treks the user has a booking for)
router.post('/', protect, async (req, res) => {
  try {
    const { trekId, rating, comment } = req.body

    if (!trekId || rating === undefined || !isNonEmptyString(comment))
      return res.status(400).json({ message: 'All fields are required' })

    if (!mongoose.isValidObjectId(trekId))
      return res.status(404).json({ message: 'Trek not found' })

    const stars = Number(rating)
    if (!Number.isInteger(stars) || stars < 1 || stars > 5)
      return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' })

    if (comment.trim().length > 500)
      return res.status(400).json({ message: 'Review must be 500 characters or fewer' })

    const booked = await Booking.exists({ user: req.userId, trek: trekId, status: 'confirmed' })
    if (!booked)
      return res.status(403).json({ message: 'You can only review treks you have booked' })

    const existing = await Review.findOne({ user: req.userId, trek: trekId })
    if (existing)
      return res.status(400).json({ message: 'You have already reviewed this trek' })

    const review = await Review.create({
      user: req.userId,
      trek: trekId,
      rating: stars,
      comment: comment.trim(),
    })

    await review.populate('user', 'name')
    res.status(201).json(review)
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'You have already reviewed this trek' })
    console.error('Create review error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /api/reviews/:id — delete own review (protected)
router.delete('/:id', protect, validateId(), async (req, res) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, user: req.userId })
    if (!review) return res.status(404).json({ message: 'Review not found' })

    await review.deleteOne()
    res.json({ message: 'Review deleted' })
  } catch (err) {
    console.error('Delete review error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
