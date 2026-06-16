import { useNotifications } from '../../context/NotificationContext.jsx'

export default function NotificationToast() {
  const { toast, dismissToast } = useNotifications()

  if (!toast) return null

  return (
    <div style={s.container} onClick={dismissToast}>
      <div style={s.toast}>
        <div style={s.avatar(toast.avatar_color)}>
          {toast.avatar || '?'}
        </div>
        <div style={s.content}>
          <div style={s.title}>{toast.title}</div>
          <div style={s.body}>
            <span style={s.from}>{toast.from_username}: </span>
            {toast.body}
          </div>
        </div>
        <button style={s.closeBtn} onClick={dismissToast}>x</button>
      </div>
    </div>
  )
}

const s = {
  container: {
    position: 'fixed', top: '16px', right: '16px', zIndex: 200,
    animation: 'slideIn 0.3s ease-out',
  },
  toast: {
    display: 'flex', alignItems: 'flex-start', gap: '10px',
    padding: '12px 14px', background: '#1e1e2a',
    border: '1px solid #2a2a32', borderRadius: '10px',
    boxShadow: '0 8px 30px rgba(0,0,0,.6)',
    maxWidth: '340px', cursor: 'pointer',
  },
  avatar: (color) => ({
    width: '32px', height: '32px', borderRadius: '8px',
    background: color || '#7F77DD', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: '600', flexShrink: 0,
  }),
  content: { flex: 1, minWidth: 0 },
  title: { fontSize: '12px', fontWeight: '600', color: '#e8e8f0', marginBottom: '2px' },
  body: {
    fontSize: '12px', color: '#6b6b7e',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  from: { color: '#9090a0', fontWeight: '500' },
  closeBtn: {
    background: 'none', border: 'none', color: '#4a4a5a',
    fontSize: '14px', cursor: 'pointer', padding: '0 2px',
    lineHeight: 1, flexShrink: 0,
  },
}
