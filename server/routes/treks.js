const express = require('express')
const router = express.Router()
const Trek = require('../models/Trek')
const validateId = require('../middleware/validateId')
const { escapeRegex } = require('../utils/text')
const { isInSeason } = require('../utils/season')

// GET /api/treks?query=&maxPrice=&month=
//   query    — matches trek name or location (plain text, case-insensitive)
//   maxPrice — highest fee per person
//   month    — 1–12; keeps treks whose best season includes that month
router.get('/', async (req, res) => {
  try {
    const { query, maxPrice, month } = req.query
    const filter = {}

    if (typeof query === 'string' && query.trim()) {
      const pattern = escapeRegex(query.trim().slice(0, 100))
      filter.$or = [
        { destTitle: { $regex: pattern, $options: 'i' } },
        { location:  { $regex: pattern, $options: 'i' } },
      ]
    }

    if (maxPrice !== undefined) {
      const price = Number(maxPrice)
      if (!Number.isFinite(price) || price < 0)
        return res.status(400).json({ message: 'maxPrice must be a positive number' })
      filter.fees = { $lte: price }
    }

    let monthNumber = null
    if (month !== undefined) {
      monthNumber = Number(month)
      if (!Number.isInteger(monthNumber) || monthNumber < 1 || monthNumber > 12)
        return res.status(400).json({ message: 'month must be a whole number from 1 to 12' })
    }

    let treks = await Trek.find(filter)
    if (monthNumber) treks = treks.filter(t => isInSeason(t.bestSeason, monthNumber))

    res.json(treks)
  } catch (err) {
    console.error('List treks error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/treks/:id
router.get('/:id', validateId(), async (req, res) => {
  try {
    const trek = await Trek.findById(req.params.id)
    if (!trek) return res.status(404).json({ message: 'Trek not found' })
    res.json(trek)
  } catch (err) {
    console.error('Get trek error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
