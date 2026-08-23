const mongoose = require('mongoose')

const trekSchema = new mongoose.Schema({
  imgKey:      { type: String, required: true },
  destTitle:   { type: String, required: true },
  location:    { type: String, required: true },
  grade:       { type: String, enum: ['Easy', 'Intermediate', 'Hard'], required: true },
  fees:        { type: Number, required: true },
  feesDisplay: { type: String, required: true },
  duration:    { type: String, required: true },
  maxAltitude: { type: String, required: true },
  bestSeason:  { type: String, required: true },
  description: { type: String, required: true },
  highlights:  [{ type: String }],
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
})

module.exports = mongoose.model('Trek', trekSchema)
