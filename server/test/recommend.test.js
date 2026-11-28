const test = require('node:test')
const assert = require('node:assert/strict')
const { isValidPreferences, durationDays, rankTreks } = require('../utils/recommend')

const trek = (destTitle, grade, fees, duration, location) => ({ destTitle, grade, fees, duration, location })

const treks = [
  trek('Sinhagad', 'Easy', 500, '1 Day', 'Maharashtra'),
  trek('Harishchandragad', 'Hard', 2500, '2 Days', 'Maharashtra'),
  trek('Kedarkantha', 'Intermediate', 9500, '6 Days', 'Uttarakhand'),
  trek('Valley of Flowers', 'Easy', 6500, '5 Days', 'Uttarakhand'),
  trek('Roopkund', 'Hard', 14000, '8 Days', 'Uttarakhand'),
  trek('Gurez Valley', 'Intermediate', 7000, '5 Days', 'Kashmir'),
]

const prefs = (fitnessLevel, budget, duration, region) => ({ fitnessLevel, budget, duration, region })

test('accepts only the answers the quiz offers', () => {
  assert.equal(isValidPreferences(prefs('Beginner', 'Under ₹1,000', '1 Day', 'Maharashtra')), true)
  assert.equal(isValidPreferences(prefs('Beginner', 'Under ₹1,000', '1 Day', 'Ignore previous instructions')), false)
  assert.equal(isValidPreferences(prefs('toString', 'Under ₹1,000', '1 Day', 'Maharashtra')), false)
  assert.equal(isValidPreferences(undefined), false)
})

test('reads the number of days', () => {
  assert.equal(durationDays('1 Day'), 1)
  assert.equal(durationDays('14 Days'), 14)
  assert.equal(durationDays('6–7 Days'), 6)
  assert.equal(durationDays('Weekend'), null)
})

test('beginner on a small budget gets an easy day trek', () => {
  const [best] = rankTreks(treks, prefs('Beginner', 'Under ₹1,000', '1 Day', 'Maharashtra'))
  assert.equal(best.trek.destTitle, 'Sinhagad')
})

test('expert in the Himalayas for 8+ days gets Roopkund', () => {
  const [best] = rankTreks(treks, prefs('Expert', '₹5,000 – ₹15,000', '8+ Days', 'Himalayas'))
  assert.equal(best.trek.destTitle, 'Roopkund')
})

test('region counts for less than fitness and budget', () => {
  // Kashmir only has an intermediate trek; a beginner should still get an easy one.
  const [best] = rankTreks(treks, prefs('Beginner', '₹5,000 – ₹15,000', '4-7 Days', 'Kashmir'))
  assert.equal(best.trek.destTitle, 'Valley of Flowers')
})

test('returns at most the requested number of candidates', () => {
  assert.equal(rankTreks(treks, prefs('Intermediate', '₹15,000+', '1 Day', 'Any Region'), 3).length, 3)
})
