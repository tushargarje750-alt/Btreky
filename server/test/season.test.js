const test = require('node:test')
const assert = require('node:assert/strict')
const { seasonMonths, isInSeason } = require('../utils/season')

const months = text => [...seasonMonths(text)].sort((a, b) => a - b)

test('reads a simple range', () => {
  assert.deepEqual(months('June – September'), [6, 7, 8, 9])
})

test('wraps ranges past December', () => {
  assert.deepEqual(months('October – March'), [1, 2, 3, 10, 11, 12])
})

test('reads several ranges and abbreviations', () => {
  assert.deepEqual(months('March – May, Sept – Nov'), [3, 4, 5, 9, 10, 11])
})

test('reads a single month next to a range', () => {
  assert.deepEqual(months('May – June, September'), [5, 6, 9])
})

test('accepts plain hyphens and "to"', () => {
  assert.deepEqual(months('Dec-Feb'), [1, 2, 12])
  assert.deepEqual(months('April to May'), [4, 5])
})

test('year-round covers every month', () => {
  assert.equal(seasonMonths('Year-round').size, 12)
})

test('unreadable text returns null and is kept by the filter', () => {
  assert.equal(seasonMonths('Monsoon'), null)
  assert.equal(seasonMonths(''), null)
  assert.equal(isInSeason('Monsoon', 7), true)
})

test('isInSeason filters by month', () => {
  assert.equal(isInSeason('October – March', 1), true)
  assert.equal(isInSeason('October – March', 7), false)
})
