const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')
const Trek = require('../models/Trek')
const protect = require('../middleware/auth')
const rateLimit = require('../middleware/rateLimit')
const { isValidPreferences, rankTreks } = require('../utils/recommend')
const { getClient, recommendFromCandidates, generatePackingList } = require('../services/ai')

// Each signed-in user gets 10 AI requests per 10 minutes, so nobody can
// run up the Groq bill.
const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  message: 'You have used the AI features a lot in the last few minutes. Please try again shortly.',
})

// POST /api/ai/recommend
router.post('/recommend', protect, aiLimiter, async (req, res) => {
  const prefs = req.body || {}
  if (!isValidPreferences(prefs)) {
    return res.status(400).json({ error: 'Please answer all four questions' })
  }

  try {
    const treks = await Trek.find(
      {},
      'imgKey destTitle location grade fees feesDisplay duration maxAltitude bestSeason'
    )
    if (treks.length === 0) return res.status(404).json({ error: 'No treks available yet' })

    // The code picks the best matches; the AI chooses among them and explains why.
    const candidates = rankTreks(treks, prefs).map(c => c.trek)
    res.json(await recommendFromCandidates(getClient(), prefs, candidates))
  } catch (err) {
    console.error('Recommend error:', err)
    res.status(500).json({ error: 'Could not get a recommendation right now' })
  }
})

// POST /api/ai/packing-list  { trekId }
router.post('/packing-list', protect, aiLimiter, async (req, res) => {
  const { trekId } = req.body || {}
  if (!mongoose.isValidObjectId(trekId)) return res.status(400).json({ error: 'A valid trek is required' })

  try {
    const trek = await Trek.findById(trekId, 'destTitle grade maxAltitude duration bestSeason')
    if (!trek) return res.status(404).json({ error: 'Trek not found' })

    const groq = getClient()
    if (!groq) return res.status(503).json({ error: 'The AI packing list is not set up on this server yet' })

    res.json(await generatePackingList(groq, trek))
  } catch (err) {
    console.error('AI packing list error:', err.message)
    res.status(502).json({ error: 'Could not generate a packing list right now. Please try again.' })
  }
})

module.exports = router
