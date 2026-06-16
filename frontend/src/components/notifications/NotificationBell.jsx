import { useState, useRef, useEffect } from 'react'
import { useNotifications } from '../../context/NotificationContext.jsx'
import { useChat } from '../../context/ChatContext.jsx'
import { formatDistanceToNow } from 'date-fns'

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications()
  const { channels, selectChannel } = useChat()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleNotifClick(notif) {
    if (!notif.read) markAsRead(notif.id)
    if (notif.channel_id) {
      const ch = channels.find(c => c.id === notif.channel_id)
      if (ch) selectChannel(ch)
    }
    setOpen(false)
  }

  return (
    <div ref={ref} style={s.wrapper}>
      <button style={s.bellBtn} onClick={() => setOpen(v => !v)} title="Notifications">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b6b7e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 01-3.46 0"/>
        </svg>
        {unreadCount > 0 && (
          <span style={s.badge}>{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div style={s.dropdown}>
          <div style={s.dropdownHeader}>
            <span style={s.dropdownTitle}>Notifications</span>
            {unreadCount > 0 && (
              <button style={s.markAllBtn} onClick={markAllRead}>Mark all read</button>
            )}
          </div>
          <div style={s.dropdownList}>
            {notifications.length === 0 ? (
              <div style={s.emptyMsg}>No notifications yet</div>
            ) : (
              notifications.map(n => (
                <button
                  key={n.id}
                  style={{ ...s.notifItem, ...(n.read ? {} : s.notifUnread) }}
                  onClick={() => handleNotifClick(n)}
                >
                  <div style={s.notifAvatar(n.avatar_color)}>
                    {n.avatar || '?'}
                  </div>
                  <div style={s.notifContent}>
                    <div style={s.notifTitle}>{n.title}</div>
                    <div style={s.notifBody}>
                      <span style={s.notifFrom}>{n.from_username}: </span>
                      {n.body}
                    </div>
                    <div style={s.notifTime}>
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                    </div>
                  </div>
                  {!n.read && <span style={s.unreadDot} />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  wrapper: { position: 'relative' },
  bellBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '6px', borderRadius: '6px', position: 'relative',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  badge: {
    position: 'absolute', top: '0', right: '0',
    background: '#E24B4A', color: '#fff', fontSize: '9px',
    fontWeight: '700', padding: '1px 4px', borderRadius: '8px',
    minWidth: '14px', textAlign: 'center', lineHeight: '14px',
  },
  dropdown: {
    position: 'absolute', top: '40px', right: '0',
    width: '340px', background: '#1a1a1f',
    border: '1px solid #2a2a32', borderRadius: '10px',
    boxShadow: '0 8px 30px rgba(0,0,0,.5)',
    zIndex: 100, overflow: 'hidden',
  },
  dropdownHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 14px', borderBottom: '1px solid #2a2a32',
  },
  dropdownTitle: { fontSize: '13px', fontWeight: '600', color: '#e8e8f0' },
  markAllBtn: {
    background: 'none', border: 'none', color: '#7F77DD',
    fontSize: '11px', cursor: 'pointer', fontWeight: '500',
  },
  dropdownList: { maxHeight: '360px', overflowY: 'auto' },
  emptyMsg: {
    padding: '30px', textAlign: 'center',
    color: '#4a4a5a', fontSize: '13px',
  },
  notifItem: {
    display: 'flex', alignItems: 'flex-start', gap: '10px',
    width: '100%', padding: '10px 14px', background: 'none', border: 'none',
    borderBottom: '1px solid #1e1e24', cursor: 'pointer', textAlign: 'left',
  },
  notifUnread: { background: '#1e1e2a' },
  notifAvatar: (color) => ({
    width: '30px', height: '30px', borderRadius: '8px',
    background: color || '#7F77DD', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '12px', fontWeight: '600', flexShrink: 0,
  }),
  notifContent: { flex: 1, minWidth: 0 },
  notifTitle: {
    fontSize: '12px', fontWeight: '600', color: '#c8c8d8',
    marginBottom: '2px',
  },
  notifBody: {
    fontSize: '12px', color: '#6b6b7e',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  notifFrom: { color: '#9090a0', fontWeight: '500' },
  notifTime: { fontSize: '10px', color: '#4a4a5a', marginTop: '3px' },
  unreadDot: {
    width: '8px', height: '8px', borderRadius: '50%',
    background: '#7F77DD', flexShrink: 0, marginTop: '4px',
  },
}
