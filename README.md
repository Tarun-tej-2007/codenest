# CodeNest — Real-Time Collaborative Coding Platform

A production-grade, real-time collaborative coding platform built with **React + Vite** on the frontend and **FastAPI + WebSockets** on the backend. Multiple users can join a room, edit shared files simultaneously, and see each other's presence live.

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Tech Stack](#tech-stack)
3. [Local Development Setup](#local-development-setup)
4. [Environment Variables](#environment-variables)
5. [Run Commands](#run-commands)
6. [Features](#features)
7. [Architecture](#architecture)
8. [Real-Time Logic](#real-time-logic)
9. [Deployment Guide](#deployment-guide)
10. [Scaling with Redis](#scaling-with-redis)
11. [Future: CRDT / OT](#future-crdt--ot)

---

## Project Structure

```
codenest/
├── frontend/                    # React + Vite app
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── editor/
│   │   │   │   ├── CodeEditor.jsx       # Monaco editor wrapper
│   │   │   │   ├── EditorToolbar.jsx    # Language selector, copy btn
│   │   │   │   ├── FileExplorer.jsx     # Multi-file sidebar
│   │   │   │   └── UserPresence.jsx     # Active users display
│   │   │   ├── hero/
│   │   │   │   ├── GlassCard.jsx        # Liquid glass card
│   │   │   │   ├── HeroSection.jsx      # Full hero with video bg
│   │   │   │   └── HeroVideo.jsx        # HLS video player
│   │   │   ├── layout/
│   │   │   │   └── Navbar.jsx           # Sticky nav, mobile menu
│   │   │   └── ui/
│   │   │       └── RoomLobby.jsx        # Create/join room UI
│   │   ├── hooks/
│   │   │   ├── useDebounce.js           # Generic debounce hook
│   │   │   └── useWebSocket.js          # WS lifecycle + event routing
│   │   ├── pages/
│   │   │   ├── Home.jsx                 # Landing page
│   │   │   ├── Editor.jsx               # Solo editor (no room)
│   │   │   └── Room.jsx                 # Collaborative room page
│   │   ├── services/
│   │   │   └── websocket.js             # WS singleton with reconnect
│   │   ├── store/
│   │   │   └── index.js                 # Zustand stores (user/room/editor)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── package.json
│
├── backend/                     # FastAPI app
│   ├── main.py                  # App entry, CORS, routes mount
│   ├── websocket/
│   │   ├── __init__.py
│   │   ├── handler.py           # WS lifecycle & message routing
│   │   └── manager.py           # Room/Connection/RoomManager
│   ├── routes/
│   │   ├── __init__.py
│   │   └── rooms.py             # REST: health, room info
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py           # Pydantic models
│   ├── utils/
│   │   ├── __init__.py
│   │   └── logging.py           # Structured logging setup
│   ├── requirements.txt
│   ├── render.yaml
│   ├── Dockerfile
│   └── .env.example
│
└── .gitignore
```

---

## Tech Stack

| Layer        | Technology                               |
|--------------|------------------------------------------|
| Frontend     | React 18, Vite 5, Tailwind CSS 3         |
| State        | Zustand                                  |
| Routing      | React Router v6                          |
| Editor       | Monaco Editor (`@monaco-editor/react`)   |
| Video        | hls.js (HLS stream playback)             |
| Icons        | lucide-react                             |
| Real-time    | Native WebSocket API (browser)           |
| Backend      | FastAPI 0.111, Python 3.11+              |
| WS Server    | FastAPI WebSockets + uvicorn             |
| Validation   | Pydantic v2                              |
| Deployment   | Vercel (frontend), Render/Railway (back) |

---

## Local Development Setup

### Prerequisites

- **Node.js** >= 18
- **Python** >= 3.11
- **npm** or **pnpm**

---

### 1. Clone the repo

```bash
git clone https://github.com/yourname/codenest.git
cd codenest
```

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy env file
cp .env.example .env

# Edit .env if needed (default points to localhost:8000)
# VITE_WS_URL=ws://localhost:8000
```

---

### 3. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate venv
# macOS / Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env file
cp .env.example .env
```

---

## Environment Variables

### Frontend (`frontend/.env`)

| Variable       | Default                    | Description                        |
|----------------|----------------------------|------------------------------------|
| `VITE_WS_URL`  | `ws://localhost:8000`      | WebSocket backend URL              |

For production:
```env
VITE_WS_URL=wss://your-backend.onrender.com
```

### Backend (`backend/.env`)

| Variable           | Default                                  | Description                     |
|--------------------|------------------------------------------|---------------------------------|
| `PORT`             | `8000`                                   | Server port                     |
| `ALLOWED_ORIGINS`  | `http://localhost:5173`                  | CORS allowed origins (CSV)      |
| `LOG_LEVEL`        | `INFO`                                   | Logging verbosity               |

For production:
```env
ALLOWED_ORIGINS=https://your-app.vercel.app
LOG_LEVEL=WARNING
```

---

## Run Commands

### Start the Backend

```bash
cd backend

# Development (with auto-reload):
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Or via Python directly:
python main.py

# Production:
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1
```

> ⚠️ Use `--workers 1` in production unless you add Redis pub/sub (see Scaling section). Multiple workers each maintain separate in-memory room state.

Backend will be available at:
- API: `http://localhost:8000`
- Swagger docs: `http://localhost:8000/docs`
- WebSocket: `ws://localhost:8000/ws/{roomId}?username=YourName`

---

### Start the Frontend

```bash
cd frontend

# Development:
npm run dev
# → http://localhost:5173

# Build for production:
npm run build

# Preview production build locally:
npm run preview
```

---

### Run Both Concurrently (from project root)

You can use two terminals, or install `concurrently`:

```bash
# Terminal 1
cd backend && source venv/bin/activate && uvicorn main:app --reload

# Terminal 2
cd frontend && npm run dev
```

---

## Features

### Frontend
- **Hero section** — full-screen HLS background video, liquid glass card, animated headline
- **Sticky navbar** — desktop links + mobile hamburger fullscreen overlay
- **Room lobby** — username auth, create room (random ID), join by code
- **Monaco Editor** — VS Code quality editing with custom CodeNest dark theme, font ligatures
- **Multi-file workspace** — add/delete/switch files, language auto-detection from extension
- **Toolbar** — language override selector, one-click copy
- **User presence** — live avatars with unique colors, online pulse dots
- **Connection status** — live/offline indicator in status bar
- **Auto-reconnect** — exponential backoff (up to 5 attempts)
- **Responsive** — works on mobile (file explorer hidden on small screens)

### Backend
- **Room-based WebSocket rooms** — isolated state per room ID
- **Shared file state** — all files synced on join, persisted in memory for session
- **Broadcast** — code updates sent to all other users in room
- **User join/leave events** — presence updates broadcasted
- **Dead connection cleanup** — failed sends auto-remove stale connections
- **Empty room GC** — rooms deleted when last user leaves
- **REST API** — health check, room info, list rooms
- **CORS** — configurable allowed origins

---

## Architecture

```
Browser A                    FastAPI Server              Browser B
─────────                    ──────────────              ─────────
  │                               │                          │
  │── WS connect /ws/ROOM1 ──────▶│                          │
  │◀─ room_state (files+users) ───│                          │
  │                               │◀─ WS connect /ws/ROOM1 ─│
  │                               │── room_state ───────────▶│
  │── code_update (main.js) ─────▶│                          │
  │                               │── code_update ──────────▶│
  │                               │  (broadcast excl. sender)│
  │                               │                          │
  │◀──────────────────────────────│◀─ code_update (styles) ──│
  │  (broadcast from B's edit)    │                          │
```

### Message Protocol

All WebSocket messages are JSON with this shape:

```json
{ "type": "event_name", "payload": { ... } }
```

| Type            | Direction    | Description                          |
|-----------------|--------------|--------------------------------------|
| `room_state`    | Server→Client | Initial sync: files + users list    |
| `code_update`   | Both         | File content change                  |
| `user_joined`   | Server→Client | Someone joined the room             |
| `user_left`     | Server→Client | Someone left the room               |
| `ping`          | Client→Server | Heartbeat                           |
| `pong`          | Server→Client | Heartbeat response                  |

---

## Real-Time Logic

### Conflict Strategy: Last-Write-Wins

When two users type simultaneously, the last update received by the server wins. The server overwrites `room.files[filename]` on every `code_update` and broadcasts to others.

This is simple and works well for small teams. See [CRDT/OT section](#future-crdt--ot) for a scalable alternative.

### Debouncing

The frontend debounces code change events at **150ms** before sending over WebSocket. This prevents flooding the server on every keystroke while still feeling instant to collaborators.

```
User types → Monaco onChange → debounce 150ms → wsService.send("code_update")
```

### Reconnection

The WebSocket service uses **exponential backoff** reconnection:
- Attempt 1: 1s delay
- Attempt 2: 2s delay
- Attempt 3: 4s delay
- ...up to 10s max, 5 attempts total

---

## Deployment Guide

### Frontend → Vercel

1. Push `frontend/` to a GitHub repo (or the whole monorepo)
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Set **Root Directory** to `frontend`
4. Add environment variable:
   ```
   VITE_WS_URL = wss://your-backend.onrender.com
   ```
5. Deploy. `vercel.json` handles SPA routing rewrites automatically.

---

### Backend → Render

1. Push `backend/` to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your repo, set **Root Directory** to `backend`
4. Set:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables:
   ```
   ALLOWED_ORIGINS = https://your-app.vercel.app
   LOG_LEVEL = WARNING
   ```
6. Deploy. Render provides a `wss://` URL automatically.

---

### Backend → Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

cd backend
railway login
railway init
railway up
```

Set environment variables in Railway dashboard. The included `Dockerfile` will be auto-detected.

---

### Backend → Docker (self-hosted)

```bash
cd backend
docker build -t codenest-backend .
docker run -p 8000:8000 \
  -e ALLOWED_ORIGINS=https://your-app.vercel.app \
  -e LOG_LEVEL=INFO \
  codenest-backend
```

---

## Scaling with Redis

The current in-memory `RoomManager` only works with a **single server process**. When you scale to multiple uvicorn workers or multiple server instances, rooms won't be shared across processes.

### Solution: Redis Pub/Sub

Replace the in-memory broadcast with Redis pub/sub:

```python
# pip install redis[asyncio]
import redis.asyncio as redis

redis_client = redis.from_url("redis://localhost:6379")

# Publishing a code update:
async def broadcast_via_redis(room_id: str, message: dict):
    await redis_client.publish(f"room:{room_id}", json.dumps(message))

# Each server instance subscribes on startup:
async def subscribe_to_room(room_id: str):
    pubsub = redis_client.pubsub()
    await pubsub.subscribe(f"room:{room_id}")
    async for msg in pubsub.listen():
        if msg["type"] == "message":
            data = json.loads(msg["data"])
            # Forward to local WebSocket connections in this room
            await local_room.broadcast(data)
```

### Architecture with Redis

```
Worker 1          Redis          Worker 2
────────          ─────          ────────
User A ──WS──▶   PUBLISH ──────▶ SUBSCRIBE
               room:ROOM1        User B ◀──WS──
```

Store shared file state in Redis hash:
```python
# Save file
await redis_client.hset(f"files:{room_id}", filename, content)

# Load all files on join
files = await redis_client.hgetall(f"files:{room_id}")

# Expire rooms after 24h inactivity
await redis_client.expire(f"files:{room_id}", 86400)
```

This makes the backend **horizontally scalable** with zero coordination overhead.

---

## Future: CRDT / OT

The current **last-write-wins** strategy causes data loss when two users edit the same line simultaneously — the first user's change is silently discarded.

### Operational Transformation (OT)

Used by Google Docs. Each edit is an operation (insert/delete at position). The server transforms concurrent operations so they apply cleanly regardless of order. Complex to implement correctly; the reference implementation is [ShareDB](https://github.com/share/sharedb).

### CRDTs (Conflict-Free Replicated Data Types)

Used by Figma, Linear, and many modern tools. CRDTs are data structures that can be merged automatically without conflicts. For text editing, **YJS** is the de-facto standard:

```bash
npm install yjs y-monaco y-websocket
```

```js
// frontend
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { MonacoBinding } from 'y-monaco'

const ydoc = new Y.Doc()
const provider = new WebsocketProvider('ws://localhost:1234', roomId, ydoc)
const ytext = ydoc.getText('monaco')

// Bind to Monaco editor
new MonacoBinding(ytext, editor.getModel(), new Set([editor]), provider.awareness)
```

Yjs handles all merge logic on the client. The server becomes a simple relay (y-websocket server). This is the **recommended upgrade path** for production CodeNest.

### Recommendation

| Stage         | Strategy          | Notes                                  |
|---------------|-------------------|----------------------------------------|
| MVP / demo    | Last-write-wins   | Current implementation                 |
| Small teams   | OT via ShareDB    | More complex, battle-tested            |
| Production    | CRDT via Yjs      | Best UX, client-side merge, scalable   |

---

## API Reference

| Method | Path                  | Description                  |
|--------|-----------------------|------------------------------|
| GET    | `/`                   | Service info                 |
| GET    | `/api/health`         | Health check + room count    |
| GET    | `/api/rooms`          | List all active rooms        |
| GET    | `/api/rooms/{id}`     | Room info (users, files)     |
| WS     | `/ws/{roomId}`        | WebSocket connection         |

WebSocket query params:
- `username` (string) — display name shown to collaborators

---

## License

MIT — free to use, modify, and deploy.
