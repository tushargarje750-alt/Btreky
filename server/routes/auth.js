const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const rateLimit = require('../middleware/rateLimit')
const { isNonEmptyString } = require('../utils/text')

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// 20 login/register attempts per IP every 15 minutes.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many attempts. Please wait a few minutes and try again.',
})

const publicUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role })

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!isNonEmptyString(name) || !isNonEmptyString(email) || typeof password !== 'string' || !password)
      return res.status(400).json({ message: 'All fields are required' })

    const cleanEmail = email.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(cleanEmail))
      return res.status(400).json({ message: 'Please enter a valid email address' })

    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' })

    if (name.trim().length > 80)
      return res.status(400).json({ message: 'Name must be 80 characters or fewer' })

    const existing = await User.findOne({ email: cleanEmail })
    if (existing)
      return res.status(400).json({ message: 'Email is already registered' })

    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({ name: name.trim(), email: cleanEmail, password: hashed })

    res.status(201).json({ token: signToken(user._id), user: publicUser(user) })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body

    // Checking the types also stops query-operator objects like {"$ne": null}.
    if (!isNonEmptyString(email) || typeof password !== 'string' || !password)
      return res.status(400).json({ message: 'Email and password are required' })

    const user = await User.findOne({ email: email.trim().toLowerCase() })
    if (!user)
      return res.status(400).json({ message: 'Invalid email or password' })

    const match = await bcrypt.compare(password, user.password)
    if (!match)
      return res.status(400).json({ message: 'Invalid email or password' })

    res.json({ token: signToken(user._id), user: publicUser(user) })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
