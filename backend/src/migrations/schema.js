import { query } from '../config/db.js'

const migrations = [
  // Users table
  `CREATE TABLE IF NOT EXISTS users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username    VARCHAR(30)  UNIQUE NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    password    TEXT NOT NULL,
    avatar      VARCHAR(10)  NOT NULL DEFAULT 'A',
    avatar_color VARCHAR(20) NOT NULL DEFAULT '#7F77DD',
    is_online   BOOLEAN NOT NULL DEFAULT false,
    last_seen   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // Channels table
  `CREATE TABLE IF NOT EXISTS channels (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    is_private  BOOLEAN NOT NULL DEFAULT false,
    created_by  UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // Channel members
  `CREATE TABLE IF NOT EXISTS channel_members (
    channel_id UUID REFERENCES channels(id) ON DELETE CASCADE,
    user_id    UUID REFERENCES users(id)    ON DELETE CASCADE,
    joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (channel_id, user_id)
  )`,

  // Messages table
  `CREATE TABLE IF NOT EXISTS messages (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id  UUID REFERENCES channels(id) ON DELETE CASCADE,
    user_id     UUID REFERENCES users(id)    ON DELETE CASCADE,
    content     TEXT NOT NULL,
    edited      BOOLEAN NOT NULL DEFAULT false,
    edited_at   TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // Direct messages
  `CREATE TABLE IF NOT EXISTS direct_messages (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    to_user_id   UUID REFERENCES users(id) ON DELETE CASCADE,
    content      TEXT NOT NULL,
    read         BOOLEAN NOT NULL DEFAULT false,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // Read receipts
  `CREATE TABLE IF NOT EXISTS read_receipts (
    channel_id    UUID REFERENCES channels(id) ON DELETE CASCADE,
    user_id       UUID REFERENCES users(id)    ON DELETE CASCADE,
    last_read_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (channel_id, user_id)
  )`,

  // Notifications table
  `CREATE TABLE IF NOT EXISTS notifications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
    type        VARCHAR(30) NOT NULL DEFAULT 'message',
    title       TEXT NOT NULL,
    body        TEXT,
    channel_id  UUID REFERENCES channels(id) ON DELETE CASCADE,
    from_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    message_id  UUID REFERENCES messages(id) ON DELETE CASCADE,
    read        BOOLEAN NOT NULL DEFAULT false,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // Indexes for performance
  `CREATE INDEX IF NOT EXISTS idx_messages_channel_id  ON messages(channel_id)`,
  `CREATE INDEX IF NOT EXISTS idx_messages_created_at  ON messages(created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_dm_users             ON direct_messages(from_user_id, to_user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_user   ON notifications(user_id, read, created_at DESC)`,

  // Seed default channels
  `INSERT INTO channels (name, description) VALUES
    ('general',   'Company-wide announcements and general chat')   ON CONFLICT (name) DO NOTHING`,
  `INSERT INTO channels (name, description) VALUES
    ('random',    'Non-work chat, memes, and water cooler talk')   ON CONFLICT (name) DO NOTHING`,
  `INSERT INTO channels (name, description) VALUES
    ('dev-team',  'Engineering discussions and code reviews')       ON CONFLICT (name) DO NOTHING`,
]

export async function runMigrations() {
  console.log('Running migrations...')
  for (const sql of migrations) {
    await query(sql)
  }
  console.log('Migrations complete')
}
