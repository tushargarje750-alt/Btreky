const test = require('node:test')
const assert = require('node:assert/strict')
const { toCategories, recommendFromCandidates, generatePackingList, withRetries } = require('../services/ai')

const full = {
  clothing: ['Fleece jacket', 'Fleece jacket', ' Rain shell '],
  gear: ['Trekking poles'],
  food: ['2 L water'],
  safety: ['First-aid kit'],
  documents: ['ID card'],
}

test('packing list keeps the five sections in order, trimmed and de-duplicated', () => {
  const { categories } = toCategories(full)
  assert.deepEqual(categories.map(c => c.name), [
    'Clothing & Layers', 'Gear & Equipment', 'Food & Water', 'Safety & First Aid', 'Documents & Essentials',
  ])
  assert.deepEqual(categories[0].items, ['Fleece jacket', 'Rain shell'])
})

test('packing list with a missing section is rejected', () => {
  assert.throws(() => toCategories({ ...full, safety: [] }), /Safety & First Aid/)
  assert.throws(() => toCategories({ clothing: ['Jacket'] }), /left out/)
})

const trek = (id, destTitle) => ({
  _id: id, destTitle, grade: 'Easy', duration: '1 Day', location: 'Maharashtra',
  feesDisplay: 'Rs.500', fees: 500, maxAltitude: '1 ft', bestSeason: 'Year-round',
})
const prefs = { fitnessLevel: 'Beginner', budget: 'Under ₹1,000', duration: '1 Day', region: 'Maharashtra' }
const candidates = [trek('a', 'First'), trek('b', 'Second')]
const fakeGroq = content => ({ chat: { completions: { create: async () => ({ choices: [{ message: { content } }] }) } } })

test('recommendation uses the AI pick when it is on the candidate list', async () => {
  const r = await recommendFromCandidates(fakeGroq('{"choice":2,"explanation":"You will love it."}'), prefs, candidates)
  assert.equal(r.trek.destTitle, 'Second')
  assert.equal(r.source, 'ai')
})

test('recommendation falls back to the top match for off-list choices, bad JSON, or no client', async () => {
  for (const groq of [
    fakeGroq('{"choice":7,"explanation":"x"}'),
    fakeGroq('{"choice":0,"explanation":"x"}'),
    fakeGroq('{"choice":1.5,"explanation":"x"}'),
    fakeGroq('{"choice":1,"explanation":"  "}'),
    fakeGroq('not json'),
    null,
  ]) {
    const r = await recommendFromCandidates(groq, prefs, candidates)
    assert.equal(r.trek.destTitle, 'First')
    assert.equal(r.source, 'rules')
  }
})

// A fake Groq client that returns the given answers in turn; an Error is thrown.
const scriptedGroq = answers => {
  let call = 0
  const groq = {
    calls: () => call,
    chat: { completions: { create: async () => {
      const answer = answers[Math.min(call++, answers.length - 1)]
      if (answer instanceof Error) throw answer
      return { choices: [{ message: { content: answer } }] }
    } } },
  }
  return groq
}
const schemaError = () => Object.assign(new Error('400 {"error":{"code":"json_validate_failed"}}'), { status: 400 })
const trekInfo = { destTitle: 'Test Peak', grade: 'Easy', maxAltitude: '1 ft', duration: '1 Day', bestSeason: 'Year-round' }

test('packing list asks again when an answer is incomplete or rejected by the schema check', async () => {
  const groq = scriptedGroq([schemaError(), JSON.stringify({ clothing: ['Jacket'] }), JSON.stringify(full)])
  const { categories } = await generatePackingList(groq, trekInfo)
  assert.equal(categories.length, 5)
  assert.equal(groq.calls(), 3)
})

test('packing list gives up after three failed tries', async () => {
  const groq = scriptedGroq([schemaError()])
  await assert.rejects(generatePackingList(groq, trekInfo), /json_validate_failed/)
  assert.equal(groq.calls(), 3)
})

test('other errors, such as a bad key, are not retried', async () => {
  let calls = 0
  const authError = Object.assign(new Error('401 invalid_api_key'), { status: 401 })
  await assert.rejects(withRetries(async () => { calls++; throw authError }), /invalid_api_key/)
  assert.equal(calls, 1)
})

test('recommendation retries a schema rejection before falling back', async () => {
  const groq = scriptedGroq([schemaError(), '{"choice":2,"explanation":"You will love it."}'])
  const r = await recommendFromCandidates(groq, prefs, candidates)
  assert.equal(r.source, 'ai')
  assert.equal(r.trek.destTitle, 'Second')
})
