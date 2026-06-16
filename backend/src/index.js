import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import dotenv from 'dotenv'

import routes from './routes/index.js'
import { setupSockets } from './services/socketService.js'
import { connectKafka } from './config/kafka.js'
import { startKafkaConsumer, setSocketIO } from './kafka/consumer.js'
import { runMigrations } from './migrations/schema.js'

dotenv.config()

const app    = express()
const server = createServer(app)
const io     = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok', time: new Date() }))

// API routes
app.use('/api', routes)

// Socket.io
setupSockets(io)

// Boot sequence
async function start() {
  try {
    // 1. Run DB migrations
    await runMigrations()

    // 2. Connect Kafka
    await connectKafka()

    // 3. Wire Socket.io into Kafka consumer
    setSocketIO(io)
    await startKafkaConsumer()

    // 4. Start HTTP server
    const PORT = process.env.PORT || 4000
    server.listen(PORT, () => {
      console.log(`\nServer running on http://localhost:${PORT}`)
      console.log(`Socket.io ready`)
      console.log(`Kafka connected\n`)
    })
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

start()
