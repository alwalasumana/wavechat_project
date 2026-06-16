import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthPage() {
  const [mode, setMode]       = useState('login')
  const [form, setForm]       = useState({ username: '', email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const { login, register }   = useAuth()
  const navigate              = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        await register(form.username, form.email, form.password)
      }
      navigate('/chat')
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <div style={styles.logoIcon}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
                fill="#7F77DD" stroke="#534AB7" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <span style={styles.logoText}>Wavechat</span>
        </div>

        <h1 style={styles.heading}>
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h1>
        <p style={styles.sub}>
          {mode === 'login' ? 'Sign in to your workspace' : 'Start chatting in seconds'}
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'register' && (
            <div style={styles.field}>
              <label style={styles.label}>Username</label>
              <input
                style={styles.input}
                placeholder="yourname"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                autoComplete="username"
                required
              />
            </div>
          )}
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div style={styles.toggle}>
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
          <button style={styles.link} onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
            {mode === 'login' ? ' Sign up' : ' Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0f0f11',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', system-ui, sans-serif",
    padding: '20px',
  },
  card: {
    background: '#1a1a1f',
    border: '1px solid #2a2a32',
    borderRadius: '16px',
    padding: '40px',
    width: '100%',
    maxWidth: '400px',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px',
  },
  logoIcon: {
    width: '38px', height: '38px', background: '#EEEDFE',
    borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontSize: '20px', fontWeight: '600', color: '#e8e8f0', letterSpacing: '-0.3px',
  },
  heading: {
    fontSize: '24px', fontWeight: '600', color: '#e8e8f0',
    margin: '0 0 6px', letterSpacing: '-0.4px',
  },
  sub: {
    fontSize: '14px', color: '#6b6b7e', margin: '0 0 28px',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '500', color: '#9898aa' },
  input: {
    padding: '10px 14px', background: '#111114',
    border: '1px solid #2a2a32', borderRadius: '8px',
    color: '#e8e8f0', fontSize: '14px', outline: 'none',
  },
  error: {
    background: '#2a1515', border: '1px solid #5a2020',
    color: '#f09595', fontSize: '13px',
    padding: '10px 14px', borderRadius: '8px',
  },
  btn: {
    padding: '11px', background: '#7F77DD', border: 'none',
    borderRadius: '8px', color: '#fff', fontSize: '14px',
    fontWeight: '500', cursor: 'pointer', marginTop: '4px',
  },
  toggle: { marginTop: '20px', textAlign: 'center', fontSize: '13px', color: '#6b6b7e' },
  link: {
    background: 'none', border: 'none', color: '#9F97ED',
    cursor: 'pointer', fontSize: '13px', fontWeight: '500',
  },
}
