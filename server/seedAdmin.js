const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config()
const User = require('./models/User')

// Creates (or promotes) the admin account from ADMIN_EMAIL and ADMIN_PASSWORD
// in server/.env. Nothing is hardcoded, so no default password ships with the repo.
async function createAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD || ''

  if (!email || password.length < 10) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) in server/.env first.')
    process.exit(1)
  }

  await mongoose.connect(process.env.MONGO_URI)

  const existing = await User.findOne({ email })
  if (existing) {
    await User.updateOne({ email }, { role: 'admin' })
    console.log(`Admin role confirmed for ${email} (password unchanged)`)
  } else {
    const hashed = await bcrypt.hash(password, 10)
    await User.create({ name: 'Admin', email, password: hashed, role: 'admin' })
    console.log(`Admin created for ${email}`)
  }

  await mongoose.disconnect()
}

createAdmin().catch(err => { console.error(err); process.exit(1) })
