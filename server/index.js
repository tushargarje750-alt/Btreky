const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const app = express()

// Comma-separated list of allowed frontend origins, e.g.
// CLIENT_ORIGIN=https://btreky.vercel.app,http://localhost:3000
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

// Set TRUST_PROXY=1 when running behind a host's proxy (Render, Railway,
// Heroku…) so rate limits see each visitor's IP, not the proxy's.
if (process.env.TRUST_PROXY) {
  const value = process.env.TRUST_PROXY
  app.set('trust proxy', /^\d+$/.test(value) ? Number(value) : value)
}

app.use(cors({ origin: allowedOrigins }))
app.use(express.json({ limit: '100kb' }))

app.use('/api/treks', require('./routes/treks'))
app.use('/api/auth', require('./routes/auth'))
app.use('/api/bookings', require('./routes/bookings'))
app.use('/api/reviews', require('./routes/reviews'))
app.use('/api/admin', require('./routes/admin'))
app.use('/api/ai',    require('./routes/ai'))

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }))

// Malformed JSON bodies and anything else that slips through.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }
  console.error(err)
  res.status(500).json({ message: 'Server error' })
})

const PORT = process.env.PORT || 5000

const { startReminderService } = require('./services/reminderService')

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
    startReminderService()
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message)
    process.exit(1)
  })
