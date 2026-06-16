import { query } from '../config/db.js'

export async function getChannels(req, res) {
  try {
    const { rows } = await query(
      `SELECT c.id, c.name, c.description, c.is_private, c.created_at,
              COUNT(DISTINCT cm.user_id)::int AS member_count,
              (SELECT COUNT(*)::int FROM messages m WHERE m.channel_id = c.id) AS message_count
       FROM channels c
       LEFT JOIN channel_members cm ON cm.channel_id = c.id
       WHERE c.is_private = false
          OR c.id IN (SELECT channel_id FROM channel_members WHERE user_id = $1)
       GROUP BY c.id
       ORDER BY c.name`,
      [req.user.id]
    )
    res.json({ channels: rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch channels' })
  }
}

export async function createChannel(req, res) {
  try {
    const { name, description, is_private = false } = req.body
    if (!name?.trim()) return res.status(400).json({ error: 'Channel name required' })

    const { rows } = await query(
      `INSERT INTO channels (name, description, is_private, created_by)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name.toLowerCase().replace(/\s+/g, '-'), description, is_private, req.user.id]
    )

    // Creator auto-joins
    await query(
      `INSERT INTO channel_members (channel_id, user_id) VALUES ($1, $2)`,
      [rows[0].id, req.user.id]
    )

    res.status(201).json({ channel: rows[0] })
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Channel name taken' })
    res.status(500).json({ error: 'Failed to create channel' })
  }
}

export async function joinChannel(req, res) {
  try {
    const { channelId } = req.params
    await query(
      `INSERT INTO channel_members (channel_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [channelId, req.user.id]
    )
    res.json({ joined: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to join channel' })
  }
}

export async function getChannelMembers(req, res) {
  try {
    const { channelId } = req.params
    const { rows } = await query(
      `SELECT u.id, u.username, u.avatar, u.avatar_color, u.is_online, u.last_seen
       FROM users u
       JOIN channel_members cm ON cm.user_id = u.id
       WHERE cm.channel_id = $1
       ORDER BY u.username`,
      [channelId]
    )
    res.json({ members: rows })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch members' })
  }
}
