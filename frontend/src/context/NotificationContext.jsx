import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api.js'
import { getSocket } from '../services/socket.js'
import { useAuth } from './AuthContext.jsx'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [toast, setToast] = useState(null)

  // Load notifications on mount
  useEffect(() => {
    if (!user) return
    api.get('/notifications').then(({ data }) => {
      setNotifications(data.notifications)
      setUnreadCount(data.unreadCount)
    })
  }, [user])

  // Listen for real-time notifications
  useEffect(() => {
    if (!user) return
    const socket = getSocket()
    if (!socket) return

    socket.on('notification', (notif) => {
      setNotifications(prev => [notif, ...prev])
      setUnreadCount(prev => prev + 1)

      // Show toast for 4 seconds
      setToast(notif)
      setTimeout(() => setToast(null), 4000)
    })

    return () => {
      socket.off('notification')
    }
  }, [user])

  const markAsRead = useCallback(async (notificationId) => {
    await api.put(`/notifications/${notificationId}/read`)
    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }, [])

  const markAllRead = useCallback(async () => {
    await api.put('/notifications/read-all')
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount, toast,
      markAsRead, markAllRead, dismissToast,
    }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => useContext(NotificationContext)
