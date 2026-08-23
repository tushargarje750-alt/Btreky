const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config()
const User = require('./models/User')

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI)

  const existing = await User.findOne({ email: 'admin@btreky.com' })
  if (existing) {
    await User.updateOne({ email: 'admin@btreky.com' }, { role: 'admin' })
    console.log('Admin role confirmed for admin@btreky.com')
    process.exit(0)
  }

  const hashed = await bcrypt.hash('admin123', 10)
  await User.create({ name: 'Admin', email: 'admin@btreky.com', password: hashed, role: 'admin' })
  console.log('Admin created — email: admin@btreky.com  password: admin123')
  process.exit(0)
}

createAdmin().catch(err => { console.error(err); process.exit(1) })
