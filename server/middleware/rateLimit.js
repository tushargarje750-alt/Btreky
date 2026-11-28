// Small in-memory, fixed-window rate limiter. Good enough for a single
// server process; use a shared store (e.g. Redis) if you run several.
module.exports = ({ windowMs, max, message = 'Too many requests, please try again later.' }) => {
  const hits = new Map()

  const timer = setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key)
    }
  }, windowMs)
  timer.unref()

  return (req, res, next) => {
    const key = req.userId || req.ip
    const now = Date.now()
    let entry = hits.get(key)

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs }
      hits.set(key, entry)
    }

    entry.count++
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)))
      return res.status(429).json({ message, error: message })
    }
    next()
  }
}
