import { query } from '../config/db.js'

export async function getNotifications(req, res) {
  try {
    const userId = req.user.id
    const limit = parseInt(req.query.limit) || 30

    const { rows } = await query(
      `SELECT n.id, n.type, n.title, n.body, n.channel_id, n.message_id,
              n.read, n.created_at,
              u.id AS from_user_id, u.username AS from_username,
              u.avatar, u.avatar_color,
              c.name AS channel_name
       FROM notifications n
       LEFT JOIN users u ON u.id = n.from_user_id
       LEFT JOIN channels c ON c.id = n.channel_id
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC
       LIMIT $2`,
      [userId, limit]
    )

    const unreadCount = rows.filter(n => !n.read).length
    res.json({ notifications: rows, unreadCount })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch notifications' })
  }
}

export async function markAsRead(req, res) {
  try {
    const { notificationId } = req.params
    await query(
      `UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2`,
      [notificationId, req.user.id]
    )
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notification as read' })
  }
}

export async function markAllRead(req, res) {
  try {
    await query(
      `UPDATE notifications SET read = true WHERE user_id = $1 AND read = false`,
      [req.user.id]
    )
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark all notifications as read' })
  }
}
