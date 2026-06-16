import { useState, useRef } from 'react'
import { useChat } from '../../context/ChatContext.jsx'
import { useTyping } from '../../hooks/useTyping.js'

export default function MessageInput() {
  const { sendMessage, activeChannel } = useChat()
  const [text, setText]                = useState('')
  const [sending, setSending]          = useState(false)
  const { onType, stopTyping }         = useTyping(activeChannel?.id)
  const textareaRef                    = useRef(null)

  async function handleSend() {
    if (!text.trim() || sending) return
    setSending(true)
    stopTyping()
    try {
      await sendMessage(text.trim())
      setText('')
      textareaRef.current?.focus()
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleChange(e) {
    setText(e.target.value)
    onType()
  }

  if (!activeChannel) return null

  return (
    <div style={s.wrap}>
      <div style={s.inputRow}>
        <textarea
          ref={textareaRef}
          style={s.textarea}
          rows={1}
          placeholder={`Message #${activeChannel.name}`}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        <button
          style={{ ...s.sendBtn, opacity: text.trim() && !sending ? 1 : 0.4 }}
          onClick={handleSend}
          disabled={!text.trim() || sending}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"
              stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
      <div style={s.hint}>Enter to send · Shift+Enter for new line</div>
    </div>
  )
}

const s = {
  wrap: {
    padding: '12px 16px 14px',
    borderTop: '1px solid #1e1e24',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },
  inputRow: {
    display: 'flex', alignItems: 'flex-end', gap: '8px',
    background: '#1a1a22', border: '1px solid #2a2a36',
    borderRadius: '12px', padding: '8px 8px 8px 14px',
  },
  textarea: {
    flex: 1, background: 'none', border: 'none', outline: 'none',
    color: '#d8d8e8', fontSize: '14px', lineHeight: '1.5',
    resize: 'none', fontFamily: 'inherit', maxHeight: '120px',
    overflowY: 'auto',
  },
  sendBtn: {
    width: '34px', height: '34px', borderRadius: '8px',
    background: '#7F77DD', border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, transition: 'opacity .15s',
  },
  hint: { fontSize: '11px', color: '#2e2e3a', marginTop: '6px', paddingLeft: '2px' },
}
