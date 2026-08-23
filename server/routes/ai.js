const express = require('express')
const router = express.Router()
const Groq = require('groq-sdk')
const Trek = require('../models/Trek')

const getClient = () => {
  const key = process.env.GROQ_API_KEY
  if (!key || key === 'your_groq_api_key_here') {
    throw new Error('Groq API key not configured. Add GROQ_API_KEY to server/.env')
  }
  return new Groq({ apiKey: key })
}

// POST /api/ai/recommend
router.post('/recommend', async (req, res) => {
  const { fitnessLevel, budget, duration, region } = req.body
  if (!fitnessLevel || !budget || !duration || !region) {
    return res.status(400).json({ error: 'All preference fields are required' })
  }

  try {
    const groq = getClient()

    const treks = await Trek.find(
      {},
      'destTitle location grade fees feesDisplay duration maxAltitude bestSeason'
    )

    const trekList = treks
      .map(
        t =>
          `ID: ${t._id} | Name: ${t.destTitle} | Location: ${t.location} | Difficulty: ${t.grade} | Fees: Rs.${t.fees} | Duration: ${t.duration} | Altitude: ${t.maxAltitude} | Season: ${t.bestSeason}`
      )
      .join('\n')

    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You are an expert trek recommendation assistant for India. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: `Recommend the single best trek for this user from the available list.

User Preferences:
- Fitness Level: ${fitnessLevel}
- Budget: ${budget}
- Duration: ${duration}
- Preferred Region: ${region}

Available Treks:
${trekList}

Match rules:
- Beginner → Easy difficulty, Intermediate → Intermediate, Expert → Hard
- Under ₹1,000 = fees under 1000, ₹1,000–₹5,000 = fees 1000-5000, ₹5,000–₹15,000 = fees 5000-15000, ₹15,000+ = fees above 15000
- Match duration preference to trek duration
- Prefer the user's region but fitness and budget match matter more

Return this exact JSON:
{
  "recommendedId": "<the exact MongoDB _id from the list>",
  "explanation": "<2-3 sentences explaining why this trek is perfect, mentioning the user's specific preferences>"
}`,
        },
      ],
    })

    const { recommendedId, explanation } = JSON.parse(
      completion.choices[0].message.content
    )

    const trek = await Trek.findById(recommendedId)
    if (!trek) throw new Error('Recommended trek not found in database')

    res.json({ trek, explanation })
  } catch (err) {
    console.error('AI recommend error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// POST /api/ai/packing-list
router.post('/packing-list', async (req, res) => {
  const { trekName, grade, maxAltitude, duration, bestSeason } = req.body
  if (!trekName) return res.status(400).json({ error: 'Trek name is required' })

  try {
    const groq = getClient()

    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You are a professional trekking guide. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: `Generate a detailed packing checklist for this trek.

Trek: ${trekName}
Difficulty: ${grade}
Max Altitude: ${maxAltitude}
Duration: ${duration}
Best Season: ${bestSeason}

Be specific and tailor items to the altitude, difficulty, and season.

Return this exact JSON:
{
  "categories": [
    {"name": "Clothing & Layers", "items": ["item1", "item2", "item3", "item4", "item5", "item6"]},
    {"name": "Gear & Equipment", "items": ["item1", "item2", "item3", "item4", "item5", "item6"]},
    {"name": "Food & Water", "items": ["item1", "item2", "item3", "item4", "item5", "item6"]},
    {"name": "Safety & First Aid", "items": ["item1", "item2", "item3", "item4", "item5", "item6"]},
    {"name": "Documents & Essentials", "items": ["item1", "item2", "item3", "item4", "item5", "item6"]}
  ]
}`,
        },
      ],
    })

    const data = JSON.parse(completion.choices[0].message.content)
    res.json(data)
  } catch (err) {
    console.error('AI packing list error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
