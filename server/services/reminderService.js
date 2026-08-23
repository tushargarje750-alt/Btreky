const cron = require('node-cron')
const nodemailer = require('nodemailer')
const Booking = require('../models/Booking')

const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })
}

const formatDate = date =>
  new Date(date).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

const buildEmail = (booking, type) => {
  const { trek, user } = booking
  const firstName = user.name.split(' ')[0]
  const isEarly = type === '2days'

  const subject = isEarly
    ? `🏔️ 2 Days to Go — ${trek.destTitle} Trek`
    : `⏰ Trek in ~12 Hours — ${trek.destTitle}`

  const tipBox = isEarly
    ? `
    <div style="background:#fffbf0;border-left:4px solid #f6c90e;border-radius:0 8px 8px 0;padding:18px;margin:24px 0;">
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
    : `
    <div style="background:#f0fff4;border-left:4px solid #38a169;border-radius:0 8px 8px 0;padding:18px;margin:24px 0;">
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
      <h2 style="color:#1a3c50;margin-top:0;font-size:22px;">
        Hi ${firstName}! ${isEarly ? '🎒 Almost time to pack!' : '⏰ Your trek is almost here!'}
      </h2>

      <p style="color:#555;font-size:15px;line-height:1.7;margin-bottom:24px;">
        ${isEarly
          ? `Your <strong>${trek.destTitle}</strong> trek is <strong>just 2 days away</strong>. Time to start your preparations!`
          : `Your <strong>${trek.destTitle}</strong> trek begins in approximately <strong>12 hours</strong>. Get a good night's sleep!`
        }
      </p>

      <div style="background:#f0f9ff;border-left:4px solid hsl(199,100%,33%);border-radius:0 8px 8px 0;padding:20px;margin-bottom:8px;">
        <h3 style="color:hsl(199,100%,33%);margin:0 0 16px;font-size:16px;">📋 Your Booking Details</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:7px 0;color:#888;font-size:13px;width:110px;">Trek</td>
            <td style="padding:7px 0;color:#1a3c50;font-weight:700;font-size:15px;">${trek.destTitle}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#888;font-size:13px;">Location</td>
            <td style="padding:7px 0;color:#1a3c50;">📍 ${trek.location}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#888;font-size:13px;">Date</td>
            <td style="padding:7px 0;color:#1a3c50;">📅 ${formatDate(booking.date)}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#888;font-size:13px;">Travellers</td>
            <td style="padding:7px 0;color:#1a3c50;">👥 ${booking.people} ${booking.people === 1 ? 'person' : 'people'}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#888;font-size:13px;">Duration</td>
            <td style="padding:7px 0;color:#1a3c50;">⏱ ${trek.duration}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#888;font-size:13px;">Difficulty</td>
            <td style="padding:7px 0;color:#1a3c50;">🏔️ ${trek.grade}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#888;font-size:13px;">Total Paid</td>
            <td style="padding:7px 0;color:hsl(187,85%,43%);font-weight:700;font-size:16px;">Rs.${booking.totalAmount.toLocaleString('en-IN')}</td>
          </tr>
        </table>
      </div>

      ${tipBox}

      <p style="color:#bbb;font-size:12px;text-align:center;margin-top:24px;border-top:1px solid #eee;padding-top:16px;">
        This is an automated reminder from BTreky. Trek safe and have fun! 🏔️<br/>
        You received this because you booked a trek at btreky.com
      </p>
    </div>
  </div>`

  return { subject, html }
}

const startReminderService = () => {
  // Run at the top of every hour
  cron.schedule('0 * * * *', async () => {
    const transporter = createTransporter()
    if (!transporter) {
      console.warn('[Reminder] Skipping — EMAIL_USER / EMAIL_PASS not set in .env')
      return
    }

    const now = new Date()
    let sent = 0

    try {
      // 2-day window: 47–49 hours from now
      const twoDayMin = new Date(now.getTime() + 47 * 3600 * 1000)
      const twoDayMax = new Date(now.getTime() + 49 * 3600 * 1000)

      const twoDayBookings = await Booking.find({
        date: { $gte: twoDayMin, $lte: twoDayMax },
        status: 'confirmed',
        'reminders.twoDaysSent': false,
      })
        .populate('user', 'name email')
        .populate('trek', 'destTitle location grade duration feesDisplay')

      for (const booking of twoDayBookings) {
        if (!booking.user?.email || !booking.trek) continue
        const { subject, html } = buildEmail(booking, '2days')
        await transporter.sendMail({
          from: `"BTreky 🏔️" <${process.env.EMAIL_USER}>`,
          to: booking.user.email,
          subject,
          html,
        })
        await Booking.findByIdAndUpdate(booking._id, { 'reminders.twoDaysSent': true })
        console.log(`[Reminder] 2-day sent → ${booking.user.email} | ${booking.trek.destTitle}`)
        sent++
      }

      // 12-hour window: 11–15 hours from now
      const hrMin = new Date(now.getTime() + 11 * 3600 * 1000)
      const hrMax = new Date(now.getTime() + 15 * 3600 * 1000)

      const sameDayBookings = await Booking.find({
        date: { $gte: hrMin, $lte: hrMax },
        status: 'confirmed',
        'reminders.sameDaySent': false,
      })
        .populate('user', 'name email')
        .populate('trek', 'destTitle location grade duration feesDisplay')

      for (const booking of sameDayBookings) {
        if (!booking.user?.email || !booking.trek) continue
        const { subject, html } = buildEmail(booking, '12hours')
        await transporter.sendMail({
          from: `"BTreky 🏔️" <${process.env.EMAIL_USER}>`,
          to: booking.user.email,
          subject,
          html,
        })
        await Booking.findByIdAndUpdate(booking._id, { 'reminders.sameDaySent': true })
        console.log(`[Reminder] 12-hr sent → ${booking.user.email} | ${booking.trek.destTitle}`)
        sent++
      }

      if (sent > 0) console.log(`[Reminder] ${sent} email(s) sent this hour`)
    } catch (err) {
      console.error('[Reminder] Error:', err.message)
    }
  })

  console.log('[Reminder] Service active — checks every hour')
}

module.exports = { startReminderService }
