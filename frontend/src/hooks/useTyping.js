import { useRef, useCallback } from 'react'
import { getSocket } from '../services/socket.js'

export function useTyping(channelId) {
  const typingRef    = useRef(false)
  const timeoutRef   = useRef(null)

  const onType = useCallback(() => {
    const socket = getSocket()
    if (!socket || !channelId) return

    if (!typingRef.current) {
      typingRef.current = true
      socket.emit('typing_start', { channelId })
    }

    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      typingRef.current = false
      socket.emit('typing_stop', { channelId })
    }, 1500)
  }, [channelId])

  const stopTyping = useCallback(() => {
    const socket = getSocket()
    clearTimeout(timeoutRef.current)
    if (typingRef.current && socket && channelId) {
      typingRef.current = false
      socket.emit('typing_stop', { channelId })
    }
  }, [channelId])

  return { onType, stopTyping }
}
