import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useChat } from '../../context/ChatContext.jsx'

export default function Sidebar() {
  const { user, logout }                                   = useAuth()
  const { channels, activeChannel, selectChannel,
          onlineUsers, unread, createChannel,
          allUsers, conversations, activeDM, selectDM,
          dmUnread }                                       = useChat()
  const [showNewChannel, setShowNewChannel]                = useState(false)
  const [newChanName, setNewChanName]                      = useState('')
  const [newChanDesc, setNewChanDesc]                      = useState('')
  const [showNewDM, setShowNewDM]                          = useState(false)

  async function handleCreate(e) {
    e.preventDefault()
    if (!newChanName.trim()) return
    await createChannel(newChanName, newChanDesc)
    setNewChanName('')
    setNewChanDesc('')
    setShowNewChannel(false)
  }

  function handleStartDM(dmUser) {
    selectDM(dmUser)
    setShowNewDM(false)
  }

  const onlineCount = Object.values(onlineUsers).filter(Boolean).length

  // Merge conversations with allUsers to show users with existing convos first
  const dmList = conversations.length > 0 ? conversations : []

  return (
    <aside style={s.sidebar}>
      {/* Workspace header */}
      <div style={s.workspaceHeader}>
        <div style={s.workspaceName}>Wavechat</div>
        <div style={s.onlinePill}>
          <span style={s.greenDot} />
          {onlineCount} online
        </div>
      </div>

      <div style={s.scrollArea}>
        {/* Channels */}
        <div style={s.sectionBlock}>
          <div style={s.sectionHeader}>
            <span style={s.sectionLabel}>Channels</span>
            <button style={s.addBtn} title="New channel" onClick={() => setShowNewChannel(v => !v)}>+</button>
          </div>

          {showNewChannel && (
            <form onSubmit={handleCreate} style={s.newChanForm}>
              <input
                style={s.miniInput}
                placeholder="channel-name"
                value={newChanName}
                onChange={e => setNewChanName(e.target.value)}
                autoFocus
              />
              <input
                style={s.miniInput}
                placeholder="Description (optional)"
                value={newChanDesc}
                onChange={e => setNewChanDesc(e.target.value)}
              />
              <button style={s.createBtn} type="submit">Create</button>
            </form>
          )}

          <div style={s.channelList}>
            {channels.map(ch => {
              const isActive = activeChannel?.id === ch.id
              const badge    = unread[ch.id] || 0
              return (
                <button
                  key={ch.id}
                  style={{ ...s.channelBtn, ...(isActive ? s.channelBtnActive : {}) }}
                  onClick={() => selectChannel(ch)}
                >
                  <span style={s.hash}>#</span>
                  <span style={s.chanName}>{ch.name}</span>
                  {badge > 0 && !isActive && (
                    <span style={s.unreadBadge}>{badge > 99 ? '99+' : badge}</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Direct Messages */}
        <div style={s.sectionBlock}>
          <div style={s.sectionHeader}>
            <span style={s.sectionLabel}>Direct Messages</span>
            <button style={s.addBtn} title="New DM" onClick={() => setShowNewDM(v => !v)}>+</button>
          </div>

          {showNewDM && (
            <div style={s.newDmList}>
              {allUsers.map(u => (
                <button
                  key={u.id}
                  style={s.newDmItem}
                  onClick={() => handleStartDM(u)}
                >
                  <div style={s.dmAvatar(u.avatar_color)}>
                    {u.avatar}
                    {(onlineUsers[u.id] || u.is_online) && <span style={s.dmOnlineDot} />}
                  </div>
                  <span style={s.dmName}>{u.username}</span>
                </button>
              ))}
              {allUsers.length === 0 && (
                <div style={s.emptyDm}>No other users yet</div>
              )}
            </div>
          )}

          <div style={s.channelList}>
            {dmList.map(conv => {
              const isActive = activeDM?.id === conv.id
              const badge = dmUnread[conv.id] || 0
              const isOnline = onlineUsers[conv.id] || conv.is_online
              return (
                <button
                  key={conv.id}
                  style={{ ...s.channelBtn, ...(isActive ? s.channelBtnActive : {}) }}
                  onClick={() => selectDM(conv)}
                >
                  <div style={s.dmAvatarSmall(conv.avatar_color)}>
                    {conv.avatar}
                    {isOnline && <span style={s.dmOnlineDotSmall} />}
                  </div>
                  <span style={s.chanName}>{conv.username}</span>
                  {badge > 0 && !isActive && (
                    <span style={s.unreadBadge}>{badge > 99 ? '99+' : badge}</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* User footer */}
      <div style={s.userFooter}>
        <div style={s.avatar(user?.avatar_color)}>
          {user?.avatar}
          <span style={s.onlineIndicator} />
        </div>
        <div style={s.userInfo}>
          <div style={s.userName}>{user?.username}</div>
          <div style={s.userStatus}>Online</div>
        </div>
        <button style={s.logoutBtn} onClick={logout} title="Sign out">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b6b7e" strokeWidth="2" strokeLinecap="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
          </svg>
        </button>
      </div>
    </aside>
  )
}

const s = {
  sidebar: {
    width: '240px', flexShrink: 0, background: '#111114',
    borderRight: '1px solid #1e1e24',
    display: 'flex', flexDirection: 'column', height: '100vh',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },
  workspaceHeader: {
    padding: '16px 16px 14px',
    borderBottom: '1px solid #1e1e24',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  workspaceName: { fontSize: '15px', fontWeight: '600', color: '#e8e8f0', letterSpacing: '-0.2px' },
  onlinePill: {
    display: 'flex', alignItems: 'center', gap: '5px',
    fontSize: '11px', color: '#6b6b7e',
  },
  greenDot: {
    width: '6px', height: '6px', borderRadius: '50%', background: '#1D9E75', display: 'inline-block',
  },
  scrollArea: { flex: 1, overflowY: 'auto', padding: '12px 8px 0' },
  sectionBlock: { marginBottom: '16px' },
  sectionHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 8px 6px',
  },
  sectionLabel: { fontSize: '11px', fontWeight: '600', color: '#4a4a5a', textTransform: 'uppercase', letterSpacing: '.06em' },
  addBtn: {
    background: 'none', border: 'none', color: '#4a4a5a',
    fontSize: '18px', cursor: 'pointer', lineHeight: 1, padding: '0 2px',
  },
  newChanForm: {
    padding: '8px', background: '#0f0f11', borderRadius: '8px',
    margin: '0 0 8px', display: 'flex', flexDirection: 'column', gap: '6px',
  },
  miniInput: {
    background: '#1a1a1f', border: '1px solid #2a2a32',
    borderRadius: '6px', padding: '6px 10px',
    color: '#e8e8f0', fontSize: '13px', outline: 'none',
  },
  createBtn: {
    background: '#7F77DD', border: 'none', borderRadius: '6px',
    color: '#fff', fontSize: '12px', fontWeight: '500',
    padding: '6px', cursor: 'pointer',
  },
  channelList: { display: 'flex', flexDirection: 'column', gap: '1px' },
  channelBtn: {
    display: 'flex', alignItems: 'center', gap: '6px',
    width: '100%', padding: '7px 8px', background: 'none', border: 'none',
    borderRadius: '6px', cursor: 'pointer', textAlign: 'left',
    color: '#6b6b7e', fontSize: '14px',
  },
  channelBtnActive: { background: '#1e1e2a', color: '#e8e8f0' },
  hash: { color: '#4a4a5a', fontSize: '16px', fontWeight: '300', flexShrink: 0 },
  chanName: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  unreadBadge: {
    background: '#7F77DD', color: '#fff', fontSize: '10px',
    fontWeight: '600', padding: '1px 6px', borderRadius: '10px', flexShrink: 0,
  },
  userFooter: {
    padding: '12px', borderTop: '1px solid #1e1e24',
    display: 'flex', alignItems: 'center', gap: '10px',
  },
  avatar: (color) => ({
    width: '32px', height: '32px', borderRadius: '8px',
    background: color || '#7F77DD', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: '600', flexShrink: 0, position: 'relative',
  }),
  onlineIndicator: {
    position: 'absolute', bottom: '-2px', right: '-2px',
    width: '9px', height: '9px', borderRadius: '50%',
    background: '#1D9E75', border: '2px solid #111114',
  },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { fontSize: '13px', fontWeight: '500', color: '#c8c8d8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userStatus: { fontSize: '11px', color: '#1D9E75' },
  logoutBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '6px' },
  newDmList: {
    padding: '4px', background: '#0f0f11', borderRadius: '8px',
    margin: '0 0 8px', maxHeight: '180px', overflowY: 'auto',
  },
  newDmItem: {
    display: 'flex', alignItems: 'center', gap: '8px',
    width: '100%', padding: '6px 8px', background: 'none', border: 'none',
    borderRadius: '6px', cursor: 'pointer', textAlign: 'left',
    color: '#c8c8d8', fontSize: '13px',
  },
  dmAvatar: (color) => ({
    width: '24px', height: '24px', borderRadius: '6px',
    background: color || '#7F77DD', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '11px', fontWeight: '600', flexShrink: 0, position: 'relative',
  }),
  dmAvatarSmall: (color) => ({
    width: '20px', height: '20px', borderRadius: '5px',
    background: color || '#7F77DD', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '10px', fontWeight: '600', flexShrink: 0, position: 'relative',
  }),
  dmOnlineDot: {
    position: 'absolute', bottom: '-1px', right: '-1px',
    width: '7px', height: '7px', borderRadius: '50%',
    background: '#1D9E75', border: '1.5px solid #111114',
  },
  dmOnlineDotSmall: {
    position: 'absolute', bottom: '-1px', right: '-1px',
    width: '6px', height: '6px', borderRadius: '50%',
    background: '#1D9E75', border: '1.5px solid #111114',
  },
  dmName: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  emptyDm: { padding: '10px 8px', color: '#4a4a5a', fontSize: '12px', textAlign: 'center' },
}
