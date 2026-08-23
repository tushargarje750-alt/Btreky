const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  trek:        { type: mongoose.Schema.Types.ObjectId, ref: 'Trek', required: true },
  date:        { type: Date, required: true },
  people:      { type: Number, required: true, min: 1, max: 20 },
  totalAmount: { type: Number, required: true },
  status:      { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  reminders: {
    twoDaysSent: { type: Boolean, default: false },
    sameDaySent:  { type: Boolean, default: false },
  },
  createdAt:   { type: Date, default: Date.now },
})

module.exports = mongoose.model('Booking', bookingSchema)
