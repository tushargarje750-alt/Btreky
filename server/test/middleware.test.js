const test = require('node:test')
const assert = require('node:assert/strict')
const { escapeRegex } = require('../utils/text')
const rateLimit = require('../middleware/rateLimit')
const validateId = require('../middleware/validateId')

// Minimal stand-in for an Express response.
const fakeRes = () => {
  const res = { statusCode: 200, body: null, headers: {} }
  res.status = code => { res.statusCode = code; return res }
  res.json = body => { res.body = body; return res }
  res.set = (k, v) => { res.headers[k] = v; return res }
  return res
}

test('escapeRegex makes search text literal', () => {
  const pattern = new RegExp(escapeRegex('Kothaligad (Peth Fort)'), 'i')
  assert.equal(pattern.test('Kothaligad (Peth Fort) Trek'), true)
  assert.doesNotThrow(() => new RegExp(escapeRegex('(')))
  assert.equal(new RegExp(escapeRegex('a.c')).test('abc'), false)
})

test('rate limiter blocks after the limit and sets Retry-After', () => {
  const limit = rateLimit({ windowMs: 60_000, max: 2 })
  const req = { ip: '1.2.3.4' }
  let passed = 0
  const next = () => { passed++ }

  limit(req, fakeRes(), next)
  limit(req, fakeRes(), next)
  const blocked = fakeRes()
  limit(req, blocked, next)

  assert.equal(passed, 2)
  assert.equal(blocked.statusCode, 429)
  assert.ok(Number(blocked.headers['Retry-After']) > 0)

  // A different visitor has their own allowance.
  limit({ ip: '5.6.7.8' }, fakeRes(), next)
  assert.equal(passed, 3)
})

test('rate limiter counts signed-in users by user id', () => {
  const limit = rateLimit({ windowMs: 60_000, max: 1 })
  let passed = 0
  limit({ ip: 'same', userId: 'a' }, fakeRes(), () => passed++)
  limit({ ip: 'same', userId: 'b' }, fakeRes(), () => passed++)
  assert.equal(passed, 2)
})

test('validateId returns 404 for malformed ids and passes valid ones', () => {
  const check = validateId()
  const bad = fakeRes()
  let passed = false
  check({ params: { id: 'not-an-id' } }, bad, () => { passed = true })
  assert.equal(bad.statusCode, 404)
  assert.equal(passed, false)

  check({ params: { id: '507f1f77bcf86cd799439011' } }, fakeRes(), () => { passed = true })
  assert.equal(passed, true)
})
