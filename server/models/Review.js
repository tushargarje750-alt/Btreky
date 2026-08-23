const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  trek:    { type: mongoose.Schema.Types.ObjectId, ref: 'Trek', required: true },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
})

reviewSchema.index({ user: 1, trek: 1 }, { unique: true })

module.exports = mongoose.model('Review', reviewSchema)
