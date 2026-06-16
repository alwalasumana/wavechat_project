import { format, isToday, isYesterday } from 'date-fns'

function formatTime(dateStr) {
  const d = new Date(dateStr)
  if (isToday(d))     return format(d, 'h:mm a')
  if (isYesterday(d)) return 'Yesterday ' + format(d, 'h:mm a')
  return format(d, 'MMM d, h:mm a')
}

export default function MessageBubble({ msg, isOwn, showAvatar }) {
  return (
    <div style={{ ...s.row, justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
      {!isOwn && showAvatar && (
        <div style={s.avatar(msg.avatar_color)}>{msg.avatar}</div>
      )}
      {!isOwn && !showAvatar && <div style={s.avatarSpacer} />}

      <div style={{ maxWidth: '72%' }}>
        {showAvatar && (
          <div style={{ ...s.meta, justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
            {!isOwn && <span style={s.username}>{msg.username}</span>}
            <span style={s.time}>{formatTime(msg.created_at)}</span>
          </div>
        )}
        <div style={{ ...s.bubble, ...(isOwn ? s.ownBubble : s.otherBubble) }}>
          {msg.content}
          {msg.edited && <span style={s.edited}> (edited)</span>}
        </div>
      </div>
    </div>
  )
}

const s = {
  row: {
    display: 'flex', alignItems: 'flex-end', gap: '8px',
    padding: '1px 16px',
  },
  avatar: (color) => ({
    width: '32px', height: '32px', borderRadius: '8px',
    background: color || '#7F77DD', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: '600', flexShrink: 0,
  }),
  avatarSpacer: { width: '32px', flexShrink: 0 },
  meta: {
    display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '3px',
  },
  username: { fontSize: '13px', fontWeight: '500', color: '#9898b8' },
  time: { fontSize: '11px', color: '#4a4a5a' },
  bubble: {
    padding: '9px 13px', borderRadius: '12px',
    fontSize: '14px', lineHeight: '1.5', wordBreak: 'break-word',
  },
  ownBubble: {
    background: '#534AB7', color: '#f0f0f8',
    borderBottomRightRadius: '3px',
  },
  otherBubble: {
    background: '#1e1e28', color: '#d8d8e8',
    borderBottomLeftRadius: '3px',
  },
  edited: { fontSize: '11px', opacity: 0.6 },
}
