import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '../config/db.js'

const AVATAR_COLORS = [
  '#7F77DD', '#1D9E75', '#D85A30', '#D4537E',
  '#378ADD', '#BA7517', '#639922', '#E24B4A',
]

function randomColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
}

function makeToken(user) {
  return jwt.sign(
    { userId: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export async function register(req, res) {
  try {
    const { username, email, password } = req.body

    if (!username || !email || !password)
      return res.status(400).json({ error: 'All fields required' })
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' })

    const hash = await bcrypt.hash(password, 12)
    const avatar = username[0].toUpperCase()
    const avatarColor = randomColor()

    const { rows } = await query(
      `INSERT INTO users (username, email, password, avatar, avatar_color)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, username, email, avatar, avatar_color`,
      [username.toLowerCase(), email.toLowerCase(), hash, avatar, avatarColor]
    )

    // Auto-join all public channels
    const channels = await query(
      `SELECT id FROM channels WHERE is_private = false`
    )
    for (const ch of channels.rows) {
      await query(
        `INSERT INTO channel_members (channel_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [ch.id, rows[0].id]
      )
    }

    const token = makeToken(rows[0])
    res.status(201).json({ token, user: rows[0] })
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Username or email already taken' })
    }
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password)
      return res.status(400).json({ error: 'Email and password required' })

    const { rows } = await query(
      `SELECT id, username, email, password, avatar, avatar_color FROM users WHERE email = $1`,
      [email.toLowerCase()]
    )

    if (!rows[0]) return res.status(401).json({ error: 'Invalid credentials' })

    const valid = await bcrypt.compare(password, rows[0].password)
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' })

    const { password: _, ...user } = rows[0]
    const token = makeToken(user)
    res.json({ token, user })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

export async function getMe(req, res) {
  res.json({ user: req.user })
}
