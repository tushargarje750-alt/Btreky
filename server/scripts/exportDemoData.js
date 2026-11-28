/**
 * Builds the data files for the GitHub Pages demo, using the same server code
 * the real API uses:
 *
 *   src/demo/data/treks.json            trek catalogue with stable ids and season months
 *   src/demo/data/recommendations.json  one recommendation per quiz answer combination
 *   src/demo/data/packing-lists.json    one AI packing list per trek
 *   public/demo-emails/*.html           the two reminder emails for a sample booking
 *
 * Usage (from server/):
 *   npm run demo:data              reuse AI results already in the files, generate the rest
 *   npm run demo:data -- --refresh regenerate every AI result
 *   npm run demo:data -- --no-ai   skip Groq; recommendations use the rule-based match
 *
 * Needs GROQ_API_KEY in server/.env for AI results. No database is used.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const catalogue = require('../data/treks')
const { seasonMonths } = require('../utils/season')
const { FITNESS, BUDGET, DURATION, REGION, rankTreks } = require('../utils/recommend')
const { getClient, recommendFromCandidates, generatePackingList, MODEL } = require('../services/ai')
const { buildEmail } = require('../services/reminderService')

const ROOT = path.join(__dirname, '..', '..')
const DATA_DIR = path.join(ROOT, 'src', 'demo', 'data')
const EMAIL_DIR = path.join(ROOT, 'public', 'demo-emails')

const args = new Set(process.argv.slice(2))
const refresh = args.has('--refresh')
const noAi = args.has('--no-ai')

// Groq's free tier allows a limited number of requests and tokens per minute,
// so calls are spaced out; the SDK also retries when it is rate-limited.
const PAUSE_MS = Number(process.env.DEMO_AI_PAUSE_MS || 5000)
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// Same id for the same trek name on every run, shaped like a MongoDB id.
const stableId = name => crypto.createHash('md5').update(name).digest('hex').slice(0, 24)

const readJson = file => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return {}
  }
}

const writeJson = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.mkdirSync(EMAIL_DIR, { recursive: true })

  const groq = noAi ? null : getClient({ maxRetries: 6 })
  if (!noAi && !groq) {
    console.warn('No GROQ_API_KEY in server/.env: recommendations will use the rule-based match and packing lists are skipped.')
  }

  // 1. Treks
  const treks = catalogue.map(trek => {
    const months = seasonMonths(trek.bestSeason)
    return { _id: stableId(trek.destTitle), ...trek, seasonMonths: months ? [...months].sort((a, b) => a - b) : null }
  })
  writeJson(path.join(DATA_DIR, 'treks.json'), treks)
  console.log(`treks.json: ${treks.length} treks`)

  // 2. Recommendations for every quiz answer combination
  const recFile = path.join(DATA_DIR, 'recommendations.json')
  const previousRecs = readJson(recFile)
  const recommendations = {}
  const combos = []
  for (const fitnessLevel of Object.keys(FITNESS))
    for (const budget of Object.keys(BUDGET))
      for (const duration of Object.keys(DURATION))
        for (const region of Object.keys(REGION)) combos.push({ fitnessLevel, budget, duration, region })

  let aiCalls = 0
  for (const [index, prefs] of combos.entries()) {
    const key = [prefs.fitnessLevel, prefs.budget, prefs.duration, prefs.region].join('|')
    const candidates = rankTreks(treks, prefs).map(c => c.trek)
    const previous = previousRecs[key]

    // Reuse an earlier AI answer if it still points at one of today's candidates.
    if (!refresh && previous?.source === 'ai' && candidates.some(t => t._id === previous.trekId)) {
      recommendations[key] = previous
      continue
    }

    if (groq && aiCalls > 0) await sleep(PAUSE_MS)
    const result = await recommendFromCandidates(groq, prefs, candidates)
    if (groq) aiCalls++
    recommendations[key] = { trekId: result.trek._id, explanation: result.explanation, source: result.source }
    if (groq) {
      console.log(`recommendation ${index + 1}/${combos.length} (${result.source}): ${key} → ${result.trek.destTitle}`)
      // Save as we go, so an interrupted run keeps its progress.
      writeJson(recFile, { ...previousRecs, ...recommendations })
    }
  }
  writeJson(recFile, recommendations)
  const aiCount = Object.values(recommendations).filter(r => r.source === 'ai').length
  console.log(`recommendations.json: ${combos.length} combinations, ${aiCount} written by AI (${MODEL})`)

  // 3. Packing lists
  const packFile = path.join(DATA_DIR, 'packing-lists.json')
  const previousLists = readJson(packFile)
  const packingLists = {}
  for (const trek of treks) {
    if (!refresh && previousLists[trek._id]) {
      packingLists[trek._id] = previousLists[trek._id]
      continue
    }
    if (!groq) continue
    if (aiCalls > 0) await sleep(PAUSE_MS)
    aiCalls++
    try {
      packingLists[trek._id] = await generatePackingList(groq, trek)
      console.log(`packing list: ${trek.destTitle}`)
      writeJson(packFile, { ...previousLists, ...packingLists })
    } catch (err) {
      console.error(`packing list failed for ${trek.destTitle}: ${err.message}`)
    }
  }
  writeJson(packFile, packingLists)
  console.log(`packing-lists.json: ${Object.keys(packingLists).length} of ${treks.length} treks`)

  // 4. Reminder email previews for a sample booking
  const sample = treks.find(t => t.destTitle === 'Kalavantin Durg') || treks[0]
  const booking = {
    user: { name: 'Demo Traveller' },
    trek: sample,
    date: new Date('2026-12-12T00:00:00Z'),
    people: 2,
    totalAmount: sample.fees * 2,
  }
  for (const [type, file] of [['2days', 'reminder-2days.html'], ['12hours', 'reminder-12hours.html']]) {
    const { subject, html } = buildEmail(booking, type)
    const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${subject}</title>
</head>
<body style="margin:0;padding:24px 12px;background:#e4e4ec;">
<p style="font-family:Arial,sans-serif;font-size:13px;color:#555;text-align:center;margin:0 0 16px;">
  Preview of a BTreky reminder email · Subject: <strong>${subject}</strong>
</p>
${html}
</body>
</html>
`
    fs.writeFileSync(path.join(EMAIL_DIR, file), page)
  }
  console.log('demo-emails: reminder-2days.html, reminder-12hours.html')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
