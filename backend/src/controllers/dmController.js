import { query } from '../config/db.js'
import { publishMessage, TOPICS } from '../config/kafka.js'

// Get all conversations (unique users you've DM'd with)
export async function getConversations(req, res) {
  try {
    const userId = req.user.id

    const { rows } = await query(
      `SELECT DISTINCT ON (other_user.id)
              other_user.id, other_user.username, other_user.avatar,
              other_user.avatar_color, other_user.is_online,
              dm.content AS last_message, dm.created_at AS last_message_at,
              (SELECT COUNT(*) FROM direct_messages
               WHERE from_user_id = other_user.id AND to_user_id = $1 AND read = false
              ) AS unread_count
       FROM direct_messages dm
       JOIN users other_user ON other_user.id = CASE
         WHEN dm.from_user_id = $1 THEN dm.to_user_id
         ELSE dm.from_user_id
       END
       WHERE dm.from_user_id = $1 OR dm.to_user_id = $1
       ORDER BY other_user.id, dm.created_at DESC`,
      [userId]
    )

    // Sort by last message time
    rows.sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at))

    res.json({ conversations: rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch conversations' })
  }
}

// Get DM messages with a specific user
export async function getDirectMessages(req, res) {
  try {
    const userId = req.user.id
    const { otherUserId } = req.params
    const limit = parseInt(req.query.limit) || 50
    const before = req.query.before || new Date().toISOString()

    const { rows } = await query(
      `SELECT dm.id, dm.content, dm.read, dm.created_at,
              u.id AS user_id, u.username, u.avatar, u.avatar_color
       FROM direct_messages dm
       JOIN users u ON u.id = dm.from_user_id
       WHERE ((dm.from_user_id = $1 AND dm.to_user_id = $2)
           OR (dm.from_user_id = $2 AND dm.to_user_id = $1))
         AND dm.created_at < $3
       ORDER BY dm.created_at DESC
       LIMIT $4`,
      [userId, otherUserId, before, limit]
    )

    // Mark unread messages from other user as read
    await query(
      `UPDATE direct_messages SET read = true
       WHERE from_user_id = $1 AND to_user_id = $2 AND read = false`,
      [otherUserId, userId]
    )

    res.json({ messages: rows.reverse() })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch direct messages' })
  }
}

// Send a DM
export async function sendDirectMessage(req, res) {
  try {
    const userId = req.user.id
    const { otherUserId } = req.params
    const { content } = req.body

    if (!content?.trim())
      return res.status(400).json({ error: 'Message cannot be empty' })

    if (userId === otherUserId)
      return res.status(400).json({ error: 'Cannot send a DM to yourself' })

    const { rows } = await query(
      `INSERT INTO direct_messages (from_user_id, to_user_id, content)
       VALUES ($1, $2, $3)
       RETURNING id, content, read, created_at`,
      [userId, otherUserId, content.trim()]
    )

    const message = {
      ...rows[0],
      user_id: userId,
      username: req.user.username,
      avatar: req.user.avatar,
      avatar_color: req.user.avatar_color,
      from_user_id: userId,
      to_user_id: otherUserId,
    }

    // Publish to Kafka for real-time delivery to both sender and recipient
    // Keep from_user_id and to_user_id as the original sender/recipient
    // Use _deliver_to to route to the correct socket room
    await publishMessage(TOPICS.NOTIFICATIONS, otherUserId, {
      ...message,
      type: 'dm',
      to_user_id: otherUserId,
    })

    // Also send to sender's room so other tabs/devices get it
    // Keep to_user_id as the original recipient so frontend can identify the conversation
    await publishMessage(TOPICS.NOTIFICATIONS, userId, {
      ...message,
      type: 'dm',
      _deliver_to: userId,
    })

    res.status(201).json({ message })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to send direct message' })
  }
}

// Get all users (for starting new DM)
export async function getUsers(req, res) {
  try {
    const { rows } = await query(
      `SELECT id, username, avatar, avatar_color, is_online
       FROM users
       WHERE id != $1
       ORDER BY username`,
      [req.user.id]
    )
    res.json({ users: rows })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' })
  }
}
