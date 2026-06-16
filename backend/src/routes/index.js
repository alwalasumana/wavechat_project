import { Router } from 'express'
import { register, login, getMe }             from '../controllers/authController.js'
import { getChannels, createChannel,
         joinChannel, getChannelMembers }      from '../controllers/channelController.js'
import { getMessages, sendMessage,
         deleteMessage }                       from '../controllers/messageController.js'
import { getNotifications, markAsRead,
         markAllRead }                         from '../controllers/notificationController.js'
import { getConversations, getDirectMessages,
         sendDirectMessage, getUsers }         from '../controllers/dmController.js'
import { authenticate }                        from '../middleware/auth.js'

const router = Router()

// Auth
router.post('/auth/register', register)
router.post('/auth/login',    login)
router.get ('/auth/me',       authenticate, getMe)

// Channels
router.get ('/channels',                    authenticate, getChannels)
router.post('/channels',                    authenticate, createChannel)
router.post('/channels/:channelId/join',    authenticate, joinChannel)
router.get ('/channels/:channelId/members', authenticate, getChannelMembers)

// Messages
router.get   ('/channels/:channelId/messages', authenticate, getMessages)
router.post  ('/channels/:channelId/messages', authenticate, sendMessage)
router.delete('/messages/:messageId',          authenticate, deleteMessage)

// Users
router.get ('/users',                          authenticate, getUsers)

// Direct Messages
router.get ('/dm/conversations',               authenticate, getConversations)
router.get ('/dm/:otherUserId/messages',        authenticate, getDirectMessages)
router.post('/dm/:otherUserId/messages',        authenticate, sendDirectMessage)

// Notifications
router.get ('/notifications',                  authenticate, getNotifications)
router.put ('/notifications/read-all',         authenticate, markAllRead)
router.put ('/notifications/:notificationId/read', authenticate, markAsRead)

export default router
