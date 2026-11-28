// Rule-based matching for the trek recommender. The code does the number
// work (budget, days, difficulty); the AI only chooses among the best
// matches and explains the choice.

const FITNESS = {
  Beginner:     { best: ['Easy'], ok: ['Intermediate'] },
  Intermediate: { best: ['Intermediate'], ok: ['Easy', 'Hard'] },
  Expert:       { best: ['Hard'], ok: ['Intermediate'] },
}

const BUDGET = {
  'Under ₹1,000':      [0, 999],
  '₹1,000 – ₹5,000':   [1000, 5000],
  '₹5,000 – ₹15,000':  [5000, 15000],
  '₹15,000+':          [15000, Infinity],
}

const DURATION = {
  '1 Day':    [1, 1],
  '2-3 Days': [2, 3],
  '4-7 Days': [4, 7],
  '8+ Days':  [8, Infinity],
}

const REGION = {
  'Maharashtra': ['maharashtra'],
  'Himalayas':   ['himalaya', 'uttarakhand', 'himachal', 'sikkim', 'ladakh', 'nepal'],
  'Kashmir':     ['kashmir'],
  'Any Region':  null,
}

const isValidPreferences = ({ fitnessLevel, budget, duration, region } = {}) =>
  Object.hasOwn(FITNESS, fitnessLevel) &&
  Object.hasOwn(BUDGET, budget) &&
  Object.hasOwn(DURATION, duration) &&
  Object.hasOwn(REGION, region)

// "5 Days" → 5, "6–7 Days" → 6, "1 Day" → 1. Unknown → null.
const durationDays = text => {
  const match = /\d+/.exec(String(text || ''))
  return match ? Number(match[0]) : null
}

const inRange = (value, [min, max]) => value != null && value >= min && value <= max

const scoreTrek = (trek, prefs) => {
  let score = 0
  const fitness = FITNESS[prefs.fitnessLevel]
  if (fitness.best.includes(trek.grade)) score += 4
  else if (fitness.ok.includes(trek.grade)) score += 1
  else score -= 3

  if (inRange(trek.fees, BUDGET[prefs.budget])) score += 3
  if (inRange(durationDays(trek.duration), DURATION[prefs.duration])) score += 2

  const regionWords = REGION[prefs.region]
  if (regionWords && regionWords.some(w => trek.location.toLowerCase().includes(w))) score += 2

  return score
}

// Best matches first; ties go to the cheaper trek.
const rankTreks = (treks, prefs, limit = 5) =>
  treks
    .map(trek => ({ trek, score: scoreTrek(trek, prefs) }))
    .sort((a, b) => b.score - a.score || a.trek.fees - b.trek.fees)
    .slice(0, limit)

module.exports = { FITNESS, BUDGET, DURATION, REGION, isValidPreferences, durationDays, scoreTrek, rankTreks }
