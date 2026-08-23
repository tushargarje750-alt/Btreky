const express = require('express')
const router = express.Router()
const Trek = require('../models/Trek')

// GET /api/treks?query=&maxPrice=
router.get('/', async (req, res) => {
  try {
    const { query, maxPrice } = req.query
    const filter = {}

    if (query) {
      filter.$or = [
        { destTitle: { $regex: query, $options: 'i' } },
        { location:  { $regex: query, $options: 'i' } },
      ]
    }

    if (maxPrice) {
      filter.fees = { $lte: Number(maxPrice) }
    }

    const treks = await Trek.find(filter)
    res.json(treks)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/treks/:id
router.get('/:id', async (req, res) => {
  try {
    const trek = await Trek.findById(req.params.id)
    if (!trek) return res.status(404).json({ message: 'Trek not found' })
    res.json(trek)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
