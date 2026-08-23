/**
 * Run this to test the reminder email immediately:
 *   node testReminder.js                        → sends to EMAIL_USER
 *   node testReminder.js friend@gmail.com       → sends to friend's email
 */

require('dotenv').config()
const nodemailer = require('nodemailer')

const EMAIL_USER = process.env.EMAIL_USER
const EMAIL_PASS = process.env.EMAIL_PASS
const SEND_TO    = process.argv[2] || EMAIL_USER   // use CLI arg if provided

if (!EMAIL_USER || EMAIL_USER === 'your_gmail@gmail.com') {
  console.error('❌  Set EMAIL_USER and EMAIL_PASS in server/.env first')
  process.exit(1)
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
})

// --- fake booking data ---
const fakeBooking = {
  user:        { name: 'Tushar Garje', email: SEND_TO },
  trek:        { destTitle: 'Kalavantin Durg', location: 'Maharashtra', grade: 'Easy', duration: '1 Day' },
  date:        new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
  people:      2,
  totalAmount: 1400,
}

const formatDate = date =>
  new Date(date).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

const buildEmail = (booking, type) => {
  const { trek, user } = booking
  const firstName = user.name.split(' ')[0]
  const isEarly = type === '2days'

  const subject = isEarly
    ? `🏔️ 2 Days to Go — ${trek.destTitle} Trek`
    : `⏰ Trek in ~12 Hours — ${trek.destTitle}`

  const tipBox = isEarly
    ? `<div style="background:#fffbf0;border-left:4px solid #f6c90e;border-radius:0 8px 8px 0;padding:18px;margin:24px 0;">
        <h4 style="color:#8a6900;margin:0 0 10px;">💡 2-Day Prep Checklist</h4>
        <ul style="color:#555;font-size:14px;margin:0;padding-left:20px;line-height:1.9;">
          <li>Check weather forecast for <strong>${trek.location}</strong></li>
          <li>Charge your phone, camera, and power bank</li>
          <li>Pack first aid kit, water bottles, and snacks</li>
          <li>Wear layered, moisture-wicking clothing</li>
          <li>Inform a friend or family member of your plan</li>
          <li>Download offline maps for the trek area</li>
        </ul>
      </div>`
    : `<div style="background:#f0fff4;border-left:4px solid #38a169;border-radius:0 8px 8px 0;padding:18px;margin:24px 0;">
        <h4 style="color:#276749;margin:0 0 10px;">✅ Final 12-Hour Checklist</h4>
        <ul style="color:#555;font-size:14px;margin:0;padding-left:20px;line-height:1.9;">
          <li>Pack is fully packed and ready at the door</li>
          <li>Sleep early tonight — big day tomorrow!</li>
          <li>Set an alarm 1 hour before your departure time</li>
          <li>Water bottles filled and energy snacks packed</li>
          <li>Emergency contacts saved on your phone</li>
          <li>Confirm meeting point with your group or guide</li>
        </ul>
      </div>`

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f0f0f6;">
    <div style="background:linear-gradient(to right,hsl(187,85%,43%),hsl(199,100%,33%));padding:32px;border-radius:12px 12px 0 0;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:30px;letter-spacing:1px;">BTreky</h1>
      <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:15px;">Your Adventure Companion</p>
    </div>
    <div style="background:#fff;padding:36px;border-radius:0 0 12px 12px;">
      <h2 style="color:#1a3c50;margin-top:0;">${isEarly ? `Hi ${firstName}! 🎒 Almost time to pack!` : `Hi ${firstName}! ⏰ Your trek is almost here!`}</h2>
      <p style="color:#555;font-size:15px;line-height:1.7;">
        ${isEarly
          ? `Your <strong>${trek.destTitle}</strong> trek is <strong>just 2 days away</strong>. Time to start your preparations!`
          : `Your <strong>${trek.destTitle}</strong> trek begins in approximately <strong>12 hours</strong>. Get a good night's sleep!`}
      </p>
      <div style="background:#f0f9ff;border-left:4px solid hsl(199,100%,33%);border-radius:0 8px 8px 0;padding:20px;margin-bottom:8px;">
        <h3 style="color:hsl(199,100%,33%);margin:0 0 16px;font-size:16px;">📋 Your Booking Details</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:7px 0;color:#888;font-size:13px;width:110px;">Trek</td><td style="padding:7px 0;color:#1a3c50;font-weight:700;">${trek.destTitle}</td></tr>
          <tr><td style="padding:7px 0;color:#888;font-size:13px;">Location</td><td style="padding:7px 0;color:#1a3c50;">📍 ${trek.location}</td></tr>
          <tr><td style="padding:7px 0;color:#888;font-size:13px;">Date</td><td style="padding:7px 0;color:#1a3c50;">📅 ${formatDate(booking.date)}</td></tr>
          <tr><td style="padding:7px 0;color:#888;font-size:13px;">Travellers</td><td style="padding:7px 0;color:#1a3c50;">👥 ${booking.people} people</td></tr>
          <tr><td style="padding:7px 0;color:#888;font-size:13px;">Duration</td><td style="padding:7px 0;color:#1a3c50;">⏱ ${trek.duration}</td></tr>
          <tr><td style="padding:7px 0;color:#888;font-size:13px;">Difficulty</td><td style="padding:7px 0;color:#1a3c50;">🏔️ ${trek.grade}</td></tr>
          <tr><td style="padding:7px 0;color:#888;font-size:13px;">Total Paid</td><td style="padding:7px 0;color:hsl(187,85%,43%);font-weight:700;">Rs.${booking.totalAmount.toLocaleString('en-IN')}</td></tr>
        </table>
      </div>
      ${tipBox}
      <p style="color:#bbb;font-size:12px;text-align:center;margin-top:24px;border-top:1px solid #eee;padding-top:16px;">
        This is a test email from BTreky. Trek safe! 🏔️
      </p>
    </div>
  </div>`

  return { subject, html }
}

async function sendTest() {
  console.log(`\nSending test emails to: ${EMAIL_USER}\n`)

  // Test 1: 2-day reminder
  const { subject: s1, html: h1 } = buildEmail(fakeBooking, '2days')
  await transporter.sendMail({
    from: `"BTreky 🏔️" <${EMAIL_USER}>`,
    to: EMAIL_USER,
    subject: s1,
    html: h1,
  })
  console.log('✅  2-day reminder email sent!')

  // Test 2: 12-hour reminder
  const { subject: s2, html: h2 } = buildEmail(fakeBooking, '12hours')
  await transporter.sendMail({
    from: `"BTreky 🏔️" <${EMAIL_USER}>`,
    to: EMAIL_USER,
    subject: s2,
    html: h2,
  })
  console.log('✅  12-hour reminder email sent!')

  console.log(`\n📬  Check your inbox at ${EMAIL_USER}\n`)
}

sendTest().catch(err => {
  console.error('❌  Failed:', err.message)
  if (err.message.includes('Invalid login')) {
    console.error('   → Make sure EMAIL_PASS is a Gmail App Password, not your regular Gmail password')
    console.error('   → Get one at: myaccount.google.com → Security → App passwords')
  }
  process.exit(1)
})
