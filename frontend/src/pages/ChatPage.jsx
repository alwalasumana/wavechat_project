import Sidebar from '../components/layout/Sidebar.jsx'
import MessageList from '../components/chat/MessageList.jsx'
import MessageInput from '../components/chat/MessageInput.jsx'
import DMMessageList from '../components/chat/DMMessageList.jsx'
import DMMessageInput from '../components/chat/DMMessageInput.jsx'
import NotificationBell from '../components/notifications/NotificationBell.jsx'
import NotificationToast from '../components/notifications/NotificationToast.jsx'
import { useChat } from '../context/ChatContext.jsx'

export default function ChatPage() {
  const { activeChannel, activeDM, onlineUsers } = useChat()

  return (
    <div style={s.app}>
      <NotificationToast />
      <Sidebar />
      <main style={s.main}>
        {activeChannel ? (
          <>
            {/* Channel header */}
            <div style={s.header}>
              <div style={s.headerLeft}>
                <span style={s.headerHash}>#</span>
                <span style={s.headerName}>{activeChannel.name}</span>
                {activeChannel.description && (
                  <>
                    <span style={s.headerDivider}>|</span>
                    <span style={s.headerDesc}>{activeChannel.description}</span>
                  </>
                )}
              </div>
              <NotificationBell />
            </div>

            <MessageList />
            <MessageInput />
          </>
        ) : activeDM ? (
          <>
            {/* DM header */}
            <div style={s.header}>
              <div style={s.headerLeft}>
                <div style={s.dmHeaderAvatar(activeDM.avatar_color)}>
                  {activeDM.avatar}
                  {(onlineUsers[activeDM.id] || activeDM.is_online) && <span style={s.dmHeaderDot} />}
                </div>
                <span style={s.headerName}>{activeDM.username}</span>
                <span style={s.headerDivider}>|</span>
                <span style={s.headerDesc}>
                  {onlineUsers[activeDM.id] || activeDM.is_online ? 'Online' : 'Offline'}
                </span>
              </div>
              <NotificationBell />
            </div>

            <DMMessageList />
            <DMMessageInput />
          </>
        ) : (
          <div style={s.empty}>
            <p style={{ color: '#4a4a5a', fontSize: '14px' }}>Select a channel or user to start chatting</p>
          </div>
        )}
      </main>
    </div>
  )
}

const s = {
  app: {
    display: 'flex', height: '100vh', background: '#0f0f11',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },
  main: {
    flex: 1, display: 'flex', flexDirection: 'column',
    overflow: 'hidden', minWidth: 0,
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 20px', borderBottom: '1px solid #1e1e24',
    background: '#111114', flexShrink: 0,
  },
  headerLeft: {
    display: 'flex', alignItems: 'center', gap: '8px',
    flex: 1, minWidth: 0,
  },
  headerHash: { color: '#534AB7', fontSize: '18px', fontWeight: '300' },
  headerName: { fontSize: '15px', fontWeight: '600', color: '#e8e8f0' },
  headerDivider: { color: '#2a2a32', fontSize: '18px', fontWeight: '100' },
  headerDesc: { fontSize: '13px', color: '#4a4a5a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  dmHeaderAvatar: (color) => ({
    width: '28px', height: '28px', borderRadius: '8px',
    background: color || '#7F77DD', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '12px', fontWeight: '600', flexShrink: 0, position: 'relative',
  }),
  dmHeaderDot: {
    position: 'absolute', bottom: '-1px', right: '-1px',
    width: '8px', height: '8px', borderRadius: '50%',
    background: '#1D9E75', border: '2px solid #111114',
  },
  empty: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
}
