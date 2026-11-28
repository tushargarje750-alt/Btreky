const mongoose = require('mongoose')

// Rejects malformed MongoDB ids in a route param with a 404 instead of
// letting Mongoose throw a CastError that turns into a 500.
module.exports = (param = 'id') => (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params[param])) {
    return res.status(404).json({ message: 'Not found' })
  }
  next()
}
