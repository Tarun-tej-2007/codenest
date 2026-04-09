import os
import logging
from fastapi import FastAPI, WebSocket, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from utils import setup_logging
from routes import router as rooms_router
from websocket import handle_websocket

load_dotenv()
setup_logging(os.getenv("LOG_LEVEL", "INFO"))

logger = logging.getLogger("codenest")

# ── App ──────────────────────────────────────────────────────
app = FastAPI(
    title="CodeNest API",
    description="Real-time collaborative coding platform backend",
    version="1.0.0",
)

# ── CORS ─────────────────────────────────────────────────────
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── REST Routes ───────────────────────────────────────────────
app.include_router(rooms_router)


# ── WebSocket Route ───────────────────────────────────────────
@app.websocket("/ws/{room_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    room_id: str,
    username: str = Query(default="Anonymous"),
):
    """
    WebSocket entry point.
    URL: ws://host/ws/{room_id}?username=YourName
    """
    logger.info(f"[WS] New connection — room={room_id}, user={username}")
    await handle_websocket(websocket, room_id, username)


# ── Root ──────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {
        "service": "CodeNest API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


# ── Entry point (for local dev) ────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=True,
        log_level="info",
    )
