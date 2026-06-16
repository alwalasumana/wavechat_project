import { authenticateSocket } from '../middleware/auth.js'
import { query } from '../config/db.js'
import { publishMessage, TOPICS } from '../config/kafka.js'

export function setupSockets(io) {
  io.use(authenticateSocket)

  io.on('connection', async (socket) => {
    const { userId, username } = socket

    console.log(`Socket connected: ${username} (${userId})`)

    // Put user in their personal notification room
    socket.join(`user:${userId}`)

    // Mark user online in DB
    await query(
      `UPDATE users SET is_online = true, last_seen = NOW() WHERE id = $1`,
      [userId]
    )

    // Publish presence event to Kafka
    await publishMessage(TOPICS.PRESENCE, userId, {
      userId, username, isOnline: true,
    })

    // Join a channel room
    socket.on('join_channel', async (channelId) => {
      socket.join(`channel:${channelId}`)

      // Update read receipt
      await query(
        `INSERT INTO read_receipts (channel_id, user_id, last_read_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (channel_id, user_id) DO UPDATE SET last_read_at = NOW()`,
        [channelId, userId]
      )
    })

    // Leave a channel room
    socket.on('leave_channel', (channelId) => {
      socket.leave(`channel:${channelId}`)
    })

    // Typing indicator — lightweight, does NOT go through Kafka
    socket.on('typing_start', ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit('user_typing', { userId, username, channelId })
    })

    socket.on('typing_stop', ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit('user_stopped_typing', { userId, channelId })
    })

    // DM typing indicators
    socket.on('dm_typing_start', ({ toUserId }) => {
      io.to(`user:${toUserId}`).emit('dm_user_typing', { userId, username })
    })

    socket.on('dm_typing_stop', ({ toUserId }) => {
      io.to(`user:${toUserId}`).emit('dm_user_stopped_typing', { userId })
    })

    // Disconnect — mark offline
    socket.on('disconnect', async () => {
      console.log(`Socket disconnected: ${username}`)

      await query(
        `UPDATE users SET is_online = false, last_seen = NOW() WHERE id = $1`,
        [userId]
      )

      await publishMessage(TOPICS.PRESENCE, userId, {
        userId, username, isOnline: false,
      })
    })
  })
}
