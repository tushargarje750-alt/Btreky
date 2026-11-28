const mongoose = require('mongoose')
require('dotenv').config()
const Trek = require('./models/Trek')

const treks = require('./data/treks')

// Upserts each trek by its name, so re-running the seed updates the
// catalogue in place and existing bookings and reviews keep pointing at
// the same trek ids. Treks added through the admin panel are left alone
// unless they share a name with a seeded trek.
async function seed() {
  await mongoose.connect(process.env.MONGO_URI)
  const result = await Trek.bulkWrite(
    treks.map(trek => ({
      updateOne: { filter: { destTitle: trek.destTitle }, update: { $set: trek }, upsert: true },
    }))
  )
  console.log(`Seeded ${treks.length} treks (${result.upsertedCount} added, ${result.modifiedCount} updated)`)
  await mongoose.disconnect()
}

seed().catch(err => { console.error(err); process.exit(1) })
