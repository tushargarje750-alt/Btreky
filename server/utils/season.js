const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

const monthNumber = word => {
  const index = MONTHS.indexOf(word.trim().toLowerCase().slice(0, 3))
  return index === -1 ? null : index + 1
}

// Turns a free-text season such as "October – March" or
// "March – May, Sept – Nov" into the set of months (1–12) it covers.
// Returns null when the text can't be read, so callers can decide what to do.
const seasonMonths = text => {
  if (typeof text !== 'string' || !text.trim()) return null
  if (/year[\s-]*round|all[\s-]*year/i.test(text)) {
    return new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  }

  const months = new Set()
  for (const part of text.split(',')) {
    const ends = part.split(/[–—-]|\bto\b/i).map(s => s.trim()).filter(Boolean)
    if (ends.length === 0) continue

    const start = monthNumber(ends[0])
    const end = monthNumber(ends[ends.length - 1])
    if (!start || !end) return null

    // Walk forward from start to end, wrapping past December.
    for (let m = start; ; m = (m % 12) + 1) {
      months.add(m)
      if (m === end) break
    }
  }
  return months.size ? months : null
}

// A trek whose season text can't be read is kept rather than hidden.
const isInSeason = (seasonText, month) => {
  const months = seasonMonths(seasonText)
  return months === null || months.has(month)
}

module.exports = { seasonMonths, isInSeason }
