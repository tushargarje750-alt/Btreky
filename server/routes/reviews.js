const express = require('express')
const router = express.Router()
const Review = require('../models/Review')
const protect = require('../middleware/auth')

// GET /api/reviews/trek/:trekId — all reviews for a trek with average rating
router.get('/trek/:trekId', async (req, res) => {
  try {
    const reviews = await Review.find({ trek: req.params.trekId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })

    const avg = reviews.length
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null

    res.json({ reviews, averageRating: avg, totalReviews: reviews.length })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/reviews — create a review (protected, one per user per trek)
router.post('/', protect, async (req, res) => {
  try {
    const { trekId, rating, comment } = req.body

    if (!trekId || !rating || !comment)
      return res.status(400).json({ message: 'All fields are required' })

    const existing = await Review.findOne({ user: req.userId, trek: trekId })
    if (existing)
      return res.status(400).json({ message: 'You have already reviewed this trek' })

    const review = await Review.create({
      user: req.userId,
      trek: trekId,
      rating: Number(rating),
      comment,
    })

    await review.populate('user', 'name')
    res.status(201).json(review)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /api/reviews/:id — delete own review (protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, user: req.userId })
    if (!review) return res.status(404).json({ message: 'Review not found' })

    await review.deleteOne()
    res.json({ message: 'Review deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
