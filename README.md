# Wavechat — Real-time Chat Platform

React + Node.js + PostgreSQL + Kafka + Socket.io

## Tech Stack

| Layer       | Technology              | Purpose                                   |
|-------------|-------------------------|-------------------------------------------|
| Frontend    | React 18 + Vite         | UI, real-time updates via Socket.io       |
| Backend     | Node.js + Express       | REST API + Socket.io server               |
| Database    | PostgreSQL               | Users, channels, messages, receipts       |
| Messaging   | Apache Kafka + kafkajs  | Fan-out messages to all server instances  |
| Real-time   | Socket.io               | WebSocket connections to clients          |

## Architecture Flow

```
Client (React)
  │
  ├── REST API (Express) ──► PostgreSQL (store/fetch data)
  │
  └── Socket.io ◄─────────── Kafka Consumer (fan-out)
                                     ▲
                          Kafka Producer (on message send)
```

**Why Kafka?** When you run multiple Node.js server instances,
a message sent to Server A needs to reach clients connected to
Server B and C. Kafka is the shared bus that makes this work.

## Quick Start (Local)

### 1. Start infrastructure
```bash
docker-compose up -d
# Starts: PostgreSQL :5432, Kafka :9092, Kafka UI :8080
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env   # edit if needed
npm run dev
# Runs migrations automatically on first start
# API: http://localhost:4000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# App: http://localhost:5173
```

## Project Structure

```
chatapp/
├── docker-compose.yml          # Local infra
│
├── backend/
│   ├── src/
│   │   ├── index.js            # Entry point — Express + Socket.io boot
│   │   ├── config/
│   │   │   ├── db.js           # PostgreSQL pool
│   │   │   └── kafka.js        # Kafka producer/consumer + topics
│   │   ├── migrations/
│   │   │   └── schema.js       # All DB tables (auto-runs on start)
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT middleware (HTTP + Socket)
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── channelController.js
│   │   │   └── messageController.js
│   │   ├── routes/
│   │   │   └── index.js        # All API routes
│   │   ├── kafka/
│   │   │   └── consumer.js     # Kafka → Socket.io bridge
│   │   └── services/
│   │       └── socketService.js # Socket.io event handlers
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx             # Router + providers
    │   ├── context/
    │   │   ├── AuthContext.jsx # Global auth state
    │   │   └── ChatContext.jsx # Channels, messages, presence
    │   ├── services/
    │   │   ├── api.js          # Axios instance
    │   │   └── socket.js       # Socket.io singleton
    │   ├── hooks/
    │   │   └── useTyping.js    # Typing indicator debounce
    │   ├── pages/
    │   │   ├── AuthPage.jsx    # Login / Register
    │   │   └── ChatPage.jsx    # Main chat layout
    │   └── components/
    │       ├── layout/
    │       │   └── Sidebar.jsx # Channel list + user footer
    │       └── chat/
    │           ├── MessageList.jsx   # Scrollable messages
    │           ├── MessageBubble.jsx # Individual message
    │           └── MessageInput.jsx  # Textarea + send button
    └── package.json
```

## Kafka Topics

| Topic                | Producer          | Consumer(s)               |
|----------------------|-------------------|---------------------------|
| `chat.messages`      | Message API       | Socket.io (fan-out)       |
| `chat.notifications` | Any service       | Socket.io → specific user |
| `chat.presence`      | Socket.io connect | All connected clients     |

## API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/channels
POST   /api/channels
POST   /api/channels/:id/join
GET    /api/channels/:id/members

GET    /api/channels/:id/messages
POST   /api/channels/:id/messages
DELETE /api/messages/:id
```

## Socket Events

| Event                | Direction      | Payload                          |
|----------------------|----------------|----------------------------------|
| `join_channel`       | Client → Server | channelId                        |
| `leave_channel`      | Client → Server | channelId                        |
| `typing_start`       | Client → Server | { channelId }                    |
| `typing_stop`        | Client → Server | { channelId }                    |
| `new_message`        | Server → Client | message object                   |
| `user_typing`        | Server → Client | { userId, username, channelId }  |
| `user_stopped_typing`| Server → Client | { userId, channelId }            |
| `presence_change`    | Server → Client | { userId, username, isOnline }   |

## Deploy for Free (Zero Cost)

| Service    | Replace with     | Free limit          |
|------------|------------------|---------------------|
| PostgreSQL | Neon.tech        | 0.5 GB forever      |
| Kafka      | Upstash Kafka    | 10k messages/day    |
| Backend    | Render.com       | Free (sleeps)       |
| Frontend   | Vercel           | Free forever        |

Just swap the env vars in `.env` — no code changes needed.
