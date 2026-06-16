import { Kafka, logLevel } from 'kafkajs'
import dotenv from 'dotenv'
dotenv.config()

const kafka = new Kafka({
  clientId: 'chatapp',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
  logLevel: logLevel.WARN,
  retry: {
    initialRetryTime: 300,
    retries: 5,
  },
})



export const producer = kafka.producer()
export const consumer = kafka.consumer({ groupId: 'chat-consumer-group' })

export const TOPICS = {
  MESSAGES:      'chat.messages',
  NOTIFICATIONS: 'chat.notifications',
  PRESENCE:      'chat.presence',
}

export async function connectKafka() {
  await producer.connect()
  await consumer.connect()
  console.log('Kafka producer & consumer connected')
}

export async function publishMessage(topic, key, value) {
  await producer.send({
    topic,
    messages: [{
      key: String(key),
      value: JSON.stringify(value),
    }],
  })
}

export default kafka
