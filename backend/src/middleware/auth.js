import jwt from 'jsonwebtoken'
import { query } from '../config/db.js'

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const { rows } = await query(
      'SELECT id, username, email, avatar, avatar_color, is_online FROM users WHERE id = $1',
      [decoded.userId]
    )

    if (!rows[0]) return res.status(401).json({ error: 'User not found' })

    req.user = rows[0]
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

export function authenticateSocket(socket, next) {
  const token = socket.handshake.auth?.token
  if (!token) return next(new Error('No token'))

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    socket.userId = decoded.userId
    socket.username = decoded.username
    next()
  } catch {
    next(new Error('Invalid token'))
  }
}
