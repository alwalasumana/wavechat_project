import { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useChat } from '../../context/ChatContext.jsx'

function DateDivider({ date }) {
  return (
    <div style={s.dateDivider}>
      <div style={s.dividerLine} />
      <span style={s.dateLabel}>{date}</span>
      <div style={s.dividerLine} />
    </div>
  )
}

function groupByDate(messages) {
  const groups = []
  let lastDate = null
  messages.forEach((msg, i) => {
    const d    = new Date(msg.created_at)
    const date = d.toDateString()
    if (date !== lastDate) {
      groups.push({ type: 'date', label: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) })
      lastDate = date
    }
    const prev = messages[i - 1]
    const showAvatar = !prev
      || prev.user_id !== msg.user_id
      || (new Date(msg.created_at) - new Date(prev.created_at)) > 5 * 60 * 1000
    groups.push({ type: 'message', msg, showAvatar })
  })
  return groups
}

export default function DMMessageList() {
  const { user }                          = useAuth()
  const { dmMessages, dmTypingUsers, activeDM } = useChat()
  const bottomRef                         = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [dmMessages, dmTypingUsers])

  const items = groupByDate(dmMessages)

  return (
    <div style={s.list}>
      {dmMessages.length === 0 && (
        <div style={s.empty}>
          <div style={s.emptyIcon(activeDM?.avatar_color)}>
            {activeDM?.avatar}
          </div>
          <div style={s.emptyTitle}>{activeDM?.username}</div>
          <div style={s.emptySub}>This is the beginning of your conversation. Say hi!</div>
        </div>
      )}

      {items.map((item, i) =>
        item.type === 'date'
          ? <DateDivider key={`date-${i}`} date={item.label} />
          : <MessageBubble
              key={item.msg.id}
              msg={item.msg}
              isOwn={item.msg.user_id === user?.id}
              showAvatar={item.showAvatar}
            />
      )}

      {dmTypingUsers.length > 0 && (
        <div style={s.typing}>
          <div style={s.typingDots}>
            <span style={{ ...s.dot, animationDelay: '0ms' }} />
            <span style={{ ...s.dot, animationDelay: '150ms' }} />
            <span style={{ ...s.dot, animationDelay: '300ms' }} />
          </div>
          <span style={s.typingText}>
            {dmTypingUsers.join(', ')} is typing...
          </span>
        </div>
      )}

      <div ref={bottomRef} style={{ height: '8px' }} />

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  )
}

const s = {
  list: {
    flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column',
    padding: '8px 0', gap: '0',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },
  empty: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '60px 20px', textAlign: 'center',
  },
  emptyIcon: (color) => ({
    width: '56px', height: '56px', borderRadius: '16px',
    background: color || '#7F77DD', color: '#fff', fontSize: '24px',
    fontWeight: '600', display: 'flex', alignItems: 'center',
    justifyContent: 'center', marginBottom: '16px',
  }),
  emptyTitle: { fontSize: '18px', fontWeight: '600', color: '#c8c8d8', marginBottom: '6px' },
  emptySub: { fontSize: '14px', color: '#4a4a5a', maxWidth: '320px' },
  dateDivider: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '12px 16px', margin: '4px 0',
  },
  dividerLine: { flex: 1, height: '1px', background: '#1e1e24' },
  dateLabel: { fontSize: '11px', color: '#4a4a5a', fontWeight: '500', whiteSpace: 'nowrap' },
  typing: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '6px 16px',
  },
  typingDots: { display: 'flex', gap: '3px', alignItems: 'center' },
  dot: {
    width: '5px', height: '5px', borderRadius: '50%',
    background: '#4a4a5a', display: 'inline-block',
    animation: 'bounce 1s ease infinite',
  },
  typingText: { fontSize: '12px', color: '#4a4a5a' },
}
