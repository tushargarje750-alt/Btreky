/**
 * Run this to test the reminder email immediately:
 *   node testReminder.js                        → sends to EMAIL_USER
 *   node testReminder.js friend@gmail.com       → sends to friend's email
 */

require('dotenv').config()
const nodemailer = require('nodemailer')
const { buildEmail } = require('./services/reminderService')

const EMAIL_USER = process.env.EMAIL_USER
const EMAIL_PASS = process.env.EMAIL_PASS
const SEND_TO    = process.argv[2] || EMAIL_USER   // use CLI arg if provided

if (!EMAIL_USER || !EMAIL_PASS || EMAIL_USER.startsWith('your_gmail')) {
  console.error('❌  Set EMAIL_USER and EMAIL_PASS in server/.env first')
  process.exit(1)
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
})

// --- fake booking data ---
const fakeBooking = {
  user:        { name: 'Test Trekker', email: SEND_TO },
  trek:        { destTitle: 'Kalavantin Durg', location: 'Maharashtra', grade: 'Easy', duration: '1 Day' },
  date:        new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
  people:      2,
  totalAmount: 1400,
}

async function sendTest() {
  console.log(`\nSending test emails to: ${SEND_TO}\n`)

  for (const [type, label] of [['2days', '2-day'], ['12hours', '12-hour']]) {
    const { subject, html } = buildEmail(fakeBooking, type)
    await transporter.sendMail({
      from: `"BTreky 🏔️" <${EMAIL_USER}>`,
      to: SEND_TO,
      subject: `[TEST] ${subject}`,
      html,
    })
    console.log(`✅  ${label} reminder email sent!`)
  }

  console.log(`\n📬  Check your inbox at ${SEND_TO}\n`)
}

sendTest().catch(err => {
  console.error('❌  Failed:', err.message)
  if (err.message.includes('Invalid login')) {
    console.error('   → Make sure EMAIL_PASS is a Gmail App Password, not your regular Gmail password')
    console.error('   → Get one at: myaccount.google.com → Security → App passwords')
  }
  process.exit(1)
})
