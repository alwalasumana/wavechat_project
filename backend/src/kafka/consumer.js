import { consumer, TOPICS } from '../config/kafka.js'

let io = null

export function setSocketIO(socketIO) {
  io = socketIO
}

export async function startKafkaConsumer() {
  await consumer.subscribe({
    topics: [TOPICS.MESSAGES, TOPICS.NOTIFICATIONS, TOPICS.PRESENCE],
    fromBeginning: false,
  })

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const data = JSON.parse(message.value.toString())

      switch (topic) {
        case TOPICS.MESSAGES:
          // Broadcast to everyone in that channel room
          if (io && data.channel_id) {
            io.to(`channel:${data.channel_id}`).emit('new_message', data)
          }
          break

        case TOPICS.NOTIFICATIONS:
          if (io) {
            const deliverTo = data._deliver_to || data.to_user_id
            if (data.type === 'dm' && deliverTo) {
              // Direct message — deliver to the target socket room
              // Remove routing field before sending to client
              const { _deliver_to, ...dmData } = data
              io.to(`user:${deliverTo}`).emit('new_dm', dmData)
            } else if (data.to_user_id) {
              // Regular notification
              io.to(`user:${data.to_user_id}`).emit('notification', data)
            }
          }
          break

        case TOPICS.PRESENCE:
          // Broadcast presence change to all connected clients
          if (io) {
            io.emit('presence_change', {
              userId:   data.userId,
              username: data.username,
              isOnline: data.isOnline,
            })
          }
          break
      }
    },
  })

  console.log('Kafka consumer running — listening on topics:', Object.values(TOPICS).join(', '))
}
