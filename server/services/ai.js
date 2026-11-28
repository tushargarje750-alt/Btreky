// Groq calls shared by the API routes and the demo export script, so both
// send exactly the same prompts.
const Groq = require('groq-sdk')

// Groq retires models from time to time (llama-3.1-8b-instant is gone), so
// the model can be changed with GROQ_MODEL in server/.env without a code change.
// See the models your key can use with: curl https://api.groq.com/openai/v1/models
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-20b'

// gpt-oss models think before answering; "low" keeps answers fast and within
// the free tier's tokens-per-minute limit.
const modelOptions = () => (MODEL.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {})

// Models that accept a strict JSON schema, so required fields can't be left out.
const supportsStrictSchema = () => MODEL.startsWith('openai/gpt-oss')

// Returns a Groq client, or null when no real key is configured.
const getClient = ({ maxRetries = 2 } = {}) => {
  const key = process.env.GROQ_API_KEY
  if (!key || key.startsWith('your_groq_api_key')) return null
  return new Groq({ apiKey: key, maxRetries })
}

// Groq checks structured answers after the model writes them and rejects one
// that misses a required field (about 1 in 6 packing lists in testing).
// Those, and answers our own checks reject, are worth asking for again.
const isRetryable = err =>
  err?.retryable === true ||
  (err?.status === 400 && /json_validate_failed|does not match the expected schema/i.test(err.message || ''))

const withRetries = async (task, attempts = 3) => {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await task()
    } catch (err) {
      lastError = err
      if (!isRetryable(err)) throw err
    }
  }
  throw lastError
}

const fallbackExplanation = (trek, prefs) =>
  `${trek.destTitle} is a ${trek.grade.toLowerCase()} ${trek.duration.toLowerCase()} trek in ${trek.location} ` +
  `costing ${trek.feesDisplay} per person, the closest match to your ${prefs.fitnessLevel.toLowerCase()} ` +
  `fitness level, ${prefs.budget} budget and ${prefs.duration} preference.`

// Asks the AI to pick one of the already-ranked candidates and explain why.
// Candidates are numbered and the AI answers with the number: asked to copy a
// 24-character id, the model got it slightly wrong about one time in four.
// Always resolves: if the AI fails or answers off-list, the top candidate is
// returned with a plain explanation and source 'rules'.
const recommendFromCandidates = async (groq, prefs, candidates) => {
  const best = candidates[0]
  const fallback = { trek: best, explanation: fallbackExplanation(best, prefs), source: 'rules' }
  if (!groq) return fallback

  const trekList = candidates
    .map(
      (t, i) =>
        `${i + 1}. ${t.destTitle} | Location: ${t.location} | Difficulty: ${t.grade} | Fees: Rs.${t.fees} | Duration: ${t.duration} | Altitude: ${t.maxAltitude} | Season: ${t.bestSeason}`
    )
    .join('\n')

  const schema = {
    type: 'object',
    properties: {
      choice: { type: 'integer', enum: candidates.map((_, i) => i + 1) },
      explanation: { type: 'string' },
    },
    required: ['choice', 'explanation'],
    additionalProperties: false,
  }

  try {
    const completion = await withRetries(() => groq.chat.completions.create({
      model: MODEL,
      response_format: supportsStrictSchema()
        ? { type: 'json_schema', json_schema: { name: 'recommendation', strict: true, schema } }
        : { type: 'json_object' },
      ...modelOptions(),
      messages: [
        {
          role: 'system',
          content: 'You are an expert trek recommendation assistant for India. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: `These treks are the closest matches to the traveller's preferences, best match first. Pick the one you would recommend (usually number 1) and explain why. You must choose one of them, even if none matches every preference; if your pick misses one (for example the region), say so briefly and why it is still the best option.

Traveller's preferences:
- Fitness Level: ${prefs.fitnessLevel}
- Budget: ${prefs.budget}
- Duration: ${prefs.duration}
- Preferred Region: ${prefs.region}

Candidate treks:
${trekList}

Return JSON:
{
  "choice": <the number of the trek you recommend>,
  "explanation": "<2-3 sentences, written to the traveller as 'you', explaining why this trek suits their fitness level, budget, trip length and region>"
}`,
        },
      ],
    }))

    const parsed = JSON.parse(completion.choices[0].message.content)
    // Only accept a trek from the candidate list; the AI's text would
    // otherwise describe a trek we aren't showing.
    const picked = candidates[Number(parsed.choice) - 1]
    if (!Number.isInteger(Number(parsed.choice)) || !picked || typeof parsed.explanation !== 'string' || !parsed.explanation.trim())
      return fallback

    return { trek: picked, explanation: parsed.explanation.trim(), source: 'ai' }
  } catch (err) {
    console.error('AI recommend error (using rule-based match):', err.message)
    return fallback
  }
}

// The five packing-list sections, as JSON keys and as the headings shown in the app.
const PACKING_CATEGORIES = [
  ['clothing', 'Clothing & Layers'],
  ['gear', 'Gear & Equipment'],
  ['food', 'Food & Water'],
  ['safety', 'Safety & First Aid'],
  ['documents', 'Documents & Essentials'],
]
const PACKING_KEYS = PACKING_CATEGORIES.map(([key]) => key)

// With a plain "JSON object" request, gpt-oss often returned only one of the
// five sections. A strict schema makes every section a required field.
const PACKING_SCHEMA = {
  type: 'object',
  properties: Object.fromEntries(PACKING_KEYS.map(key => [key, { type: 'array', items: { type: 'string' } }])),
  required: PACKING_KEYS,
  additionalProperties: false,
}

// Turns the model's answer into the { categories: [{ name, items }] } shape the
// app shows. Throws unless every section has at least one item.
const toCategories = data => {
  const categories = PACKING_CATEGORIES.map(([key, name]) => {
    const items = Array.isArray(data?.[key]) ? data[key] : []
    const clean = [...new Set(items.filter(i => typeof i === 'string').map(i => i.trim()).filter(Boolean))]
    return { name, items: clean.slice(0, 12) }
  })
  const missing = categories.filter(c => c.items.length === 0).map(c => c.name)
  if (missing.length) {
    const err = new Error(`AI left out: ${missing.join(', ')}`)
    err.retryable = true
    throw err
  }
  return { categories }
}

// Generates a categorised packing list for one trek, asking again (up to three
// tries in all) if an answer leaves out a section. Throws if every try fails.
const generatePackingList = (groq, trek) => withRetries(async () => {
  const completion = await groq.chat.completions.create({
    model: MODEL,
    response_format: supportsStrictSchema()
      ? { type: 'json_schema', json_schema: { name: 'packing_list', strict: true, schema: PACKING_SCHEMA } }
      : { type: 'json_object' },
    ...modelOptions(),
    messages: [
      {
        role: 'system',
        content: 'You are a professional trekking guide. Always respond with valid JSON only.',
      },
      {
        role: 'user',
        content: `Write a packing checklist for this trek, with 6 to 10 specific items in each of these five sections: clothing (clothing and layers), gear (gear and equipment), food (food and water), safety (safety and first aid), documents (documents and essentials).

Trek: ${trek.destTitle}
Difficulty: ${trek.grade}
Max Altitude: ${trek.maxAltitude}
Duration: ${trek.duration}
Best Season: ${trek.bestSeason}

Tailor the items to the altitude, difficulty and season.

Return JSON with exactly these keys, each a list of item strings:
{"clothing": [...], "gear": [...], "food": [...], "safety": [...], "documents": [...]}`,
      },
    ],
  })

  return toCategories(JSON.parse(completion.choices[0].message.content))
})

module.exports = { MODEL, getClient, fallbackExplanation, recommendFromCandidates, generatePackingList, toCategories, withRetries }
