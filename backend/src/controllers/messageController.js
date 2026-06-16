import { query } from '../config/db.js'
import { publishMessage, TOPICS } from '../config/kafka.js'

export async function getMessages(req, res) {
  try {
    const { channelId } = req.params
    const limit  = parseInt(req.query.limit)  || 50
    const before = req.query.before || new Date().toISOString()

    const { rows } = await query(
      `SELECT m.id, m.content, m.edited, m.edited_at, m.created_at,
              u.id AS user_id, u.username, u.avatar, u.avatar_color
       FROM messages m
       JOIN users u ON u.id = m.user_id
       WHERE m.channel_id = $1 AND m.created_at < $2
       ORDER BY m.created_at DESC
       LIMIT $3`,
      [channelId, before, limit]
    )

    res.json({ messages: rows.reverse() })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch messages' })
  }
}

export async function sendMessage(req, res) {
  try {
    const { channelId } = req.params
    const { content } = req.body
    const userId = req.user.id

    if (!content?.trim())
      return res.status(400).json({ error: 'Message cannot be empty' })

    const { rows } = await query(
      `INSERT INTO messages (channel_id, user_id, content)
       VALUES ($1, $2, $3)
       RETURNING id, content, edited, created_at`,
      [channelId, userId, content.trim()]
    )

    const message = {
      ...rows[0],
      user_id:      req.user.id,
      username:     req.user.username,
      avatar:       req.user.avatar,
      avatar_color: req.user.avatar_color,
      channel_id:   channelId,
    }

    // Publish to Kafka — consumers (Socket.io fanout) will broadcast to all clients
    await publishMessage(TOPICS.MESSAGES, channelId, message)

    // Notify all channel members except the sender
    const members = await query(
      `SELECT user_id FROM channel_members WHERE channel_id = $1 AND user_id != $2`,
      [channelId, userId]
    )

    const channelResult = await query(`SELECT name FROM channels WHERE id = $1`, [channelId])
    const channelName = channelResult.rows[0]?.name || 'unknown'

    for (const member of members.rows) {
      const { rows: notifRows } = await query(
        `INSERT INTO notifications (user_id, type, title, body, channel_id, from_user_id, message_id)
         VALUES ($1, 'message', $2, $3, $4, $5, $6) RETURNING id, created_at`,
        [
          member.user_id,
          `New message in #${channelName}`,
          content.trim().length > 100 ? content.trim().substring(0, 100) + '...' : content.trim(),
          channelId,
          userId,
          rows[0].id,
        ]
      )

      await publishMessage(TOPICS.NOTIFICATIONS, member.user_id, {
        id: notifRows[0].id,
        type: 'message',
        title: `New message in #${channelName}`,
        body: content.trim().length > 100 ? content.trim().substring(0, 100) + '...' : content.trim(),
        channel_id: channelId,
        channel_name: channelName,
        from_user_id: userId,
        from_username: req.user.username,
        avatar: req.user.avatar,
        avatar_color: req.user.avatar_color,
        message_id: rows[0].id,
        read: false,
        created_at: notifRows[0].created_at,
        to_user_id: member.user_id,
      })
    }

    res.status(201).json({ message })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to send message' })
  }
}

export async function deleteMessage(req, res) {
  try {
    const { messageId } = req.params
    const { rows } = await query(
      `DELETE FROM messages WHERE id = $1 AND user_id = $2 RETURNING id`,
      [messageId, req.user.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'Message not found' })
    res.json({ deleted: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete message' })
  }
}
