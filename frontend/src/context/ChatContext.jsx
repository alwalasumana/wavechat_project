import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api.js'
import { getSocket } from '../services/socket.js'
import { useAuth } from './AuthContext.jsx'

const ChatContext = createContext(null)

export function ChatProvider({ children }) {
  const { user }                          = useAuth()
  const [channels, setChannels]           = useState([])
  const [activeChannel, setActiveChannel] = useState(null)
  const [messages, setMessages]           = useState({})   // { channelId: [...] }
  const [onlineUsers, setOnlineUsers]     = useState({})   // { userId: bool }
  const [typingUsers, setTypingUsers]     = useState({})   // { channelId: [username] }
  const [unread, setUnread]               = useState({})   // { channelId: count }

  // DM state
  const [allUsers, setAllUsers]           = useState([])
  const [conversations, setConversations] = useState([])
  const [activeDM, setActiveDM]           = useState(null)  // { id, username, avatar, avatar_color }
  const [dmMessages, setDmMessages]       = useState({})    // { odm_userId: [...] }
  const [dmUnread, setDmUnread]           = useState({})    // { userId: count }
  const [dmTypingUsers, setDmTypingUsers] = useState({})    // { userId: username }

  // Load channels + users + conversations on mount
  useEffect(() => {
    if (!user) return
    api.get('/channels').then(({ data }) => {
      setChannels(data.channels)
      if (data.channels.length > 0) selectChannel(data.channels[0])
    })
    api.get('/users').then(({ data }) => setAllUsers(data.users))
    api.get('/dm/conversations').then(({ data }) => {
      setConversations(data.conversations)
      // Initialize unread counts
      const unreadMap = {}
      data.conversations.forEach(c => {
        if (c.unread_count > 0) unreadMap[c.id] = parseInt(c.unread_count)
      })
      setDmUnread(unreadMap)
    })
  }, [user])

  // Socket event listeners
  useEffect(() => {
    if (!user) return
    const socket = getSocket()
    if (!socket) return

    socket.on('new_message', (msg) => {
      setMessages(prev => ({
        ...prev,
        [msg.channel_id]: [...(prev[msg.channel_id] || []), msg],
      }))
      setUnread(prev => {
        if (activeChannel?.id === msg.channel_id) return prev
        return { ...prev, [msg.channel_id]: (prev[msg.channel_id] || 0) + 1 }
      })
    })

    socket.on('new_dm', (dm) => {
      const otherUserId = dm.from_user_id === user.id ? dm.to_user_id : dm.from_user_id
      // Avoid duplicates — don't add if we already have this message id
      setDmMessages(prev => {
        const existing = prev[otherUserId] || []
        if (existing.some(m => m.id === dm.id)) return prev
        return { ...prev, [otherUserId]: [...existing, dm] }
      })

      // Update conversation list
      setConversations(prev => {
        const filtered = prev.filter(c => c.id !== otherUserId)
        const existing = prev.find(c => c.id === otherUserId)
        const entry = existing || {
          id: otherUserId,
          username: dm.from_user_id === user.id ? dm.to_user_id : dm.username,
          avatar: dm.avatar,
          avatar_color: dm.avatar_color,
        }
        return [{ ...entry, last_message: dm.content, last_message_at: dm.created_at }, ...filtered]
      })

      // Increment unread if not viewing this DM
      if (activeDM?.id !== otherUserId && dm.from_user_id !== user.id) {
        setDmUnread(prev => ({ ...prev, [otherUserId]: (prev[otherUserId] || 0) + 1 }))
      }
    })

    socket.on('presence_change', ({ userId, isOnline }) => {
      setOnlineUsers(prev => ({ ...prev, [userId]: isOnline }))
    })

    socket.on('user_typing', ({ userId: uid, username, channelId }) => {
      if (uid === user.id) return
      setTypingUsers(prev => ({
        ...prev,
        [channelId]: [...new Set([...(prev[channelId] || []), username])],
      }))
    })

    socket.on('user_stopped_typing', ({ userId: uid, channelId }) => {
      if (uid === user.id) return
      setTypingUsers(prev => ({
        ...prev,
        [channelId]: (prev[channelId] || []).filter(u => u !== uid),
      }))
    })

    socket.on('dm_user_typing', ({ userId: uid, username }) => {
      if (uid === user.id) return
      setDmTypingUsers(prev => ({ ...prev, [uid]: username }))
    })

    socket.on('dm_user_stopped_typing', ({ userId: uid }) => {
      if (uid === user.id) return
      setDmTypingUsers(prev => {
        const next = { ...prev }
        delete next[uid]
        return next
      })
    })

    return () => {
      socket.off('new_message')
      socket.off('new_dm')
      socket.off('presence_change')
      socket.off('user_typing')
      socket.off('user_stopped_typing')
      socket.off('dm_user_typing')
      socket.off('dm_user_stopped_typing')
    }
  }, [user, activeChannel, activeDM])

  const selectChannel = useCallback(async (channel) => {
    setActiveDM(null) // deselect DM
    setActiveChannel(channel)
    setUnread(prev => ({ ...prev, [channel.id]: 0 }))

    const socket = getSocket()
    if (socket) {
      if (activeChannel) socket.emit('leave_channel', activeChannel.id)
      socket.emit('join_channel', channel.id)
    }

    if (!messages[channel.id]) {
      const { data } = await api.get(`/channels/${channel.id}/messages`)
      setMessages(prev => ({ ...prev, [channel.id]: data.messages }))
    }
  }, [activeChannel, messages])

  const selectDM = useCallback(async (dmUser) => {
    setActiveChannel(null) // deselect channel
    const socket = getSocket()
    if (socket && activeChannel) socket.emit('leave_channel', activeChannel.id)

    setActiveDM(dmUser)
    setDmUnread(prev => ({ ...prev, [dmUser.id]: 0 }))

    if (!dmMessages[dmUser.id]) {
      const { data } = await api.get(`/dm/${dmUser.id}/messages`)
      setDmMessages(prev => ({ ...prev, [dmUser.id]: data.messages }))
    }
  }, [activeChannel, dmMessages])

  const sendMessage = useCallback(async (content) => {
    if (!activeChannel || !content.trim()) return
    await api.post(`/channels/${activeChannel.id}/messages`, { content })
  }, [activeChannel])

  const sendDM = useCallback(async (content) => {
    if (!activeDM || !content.trim()) return
    await api.post(`/dm/${activeDM.id}/messages`, { content })
  }, [activeDM])

  const createChannel = useCallback(async (name, description) => {
    const { data } = await api.post('/channels', { name, description })
    setChannels(prev => [...prev, data.channel])
    selectChannel(data.channel)
  }, [selectChannel])

  return (
    <ChatContext.Provider value={{
      // Channel state
      channels, activeChannel, selectChannel,
      messages: messages[activeChannel?.id] || [],
      onlineUsers, typingUsers: typingUsers[activeChannel?.id] || [],
      unread, sendMessage, createChannel, setChannels,
      // DM state
      allUsers, conversations, activeDM, selectDM,
      dmMessages: dmMessages[activeDM?.id] || [],
      dmUnread, sendDM,
      dmTypingUsers: activeDM ? (dmTypingUsers[activeDM.id] ? [dmTypingUsers[activeDM.id]] : []) : [],
    }}>
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => useContext(ChatContext)
