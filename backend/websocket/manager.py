import uuid
import json
import asyncio
from typing import Dict, Set, Optional
from fastapi import WebSocket
import logging

logger = logging.getLogger("codenest")

DEFAULT_FILES = {
    "main.js": "// Welcome to CodeNest!\n// Start coding collaboratively...\n\nconsole.log(\"Hello, CodeNest!\");\n",
    "index.html": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <title>My App</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n  <script src=\"main.js\"></script>\n</body>\n</html>\n",
    "styles.css": "/* Global Styles */\nbody {\n  margin: 0;\n  font-family: sans-serif;\n  background: #070b0a;\n  color: #fff;\n}\n",
}


class Connection:
    """Represents a single WebSocket connection."""

    def __init__(self, websocket: WebSocket, user_id: str, username: str):
        self.websocket = websocket
        self.user_id = user_id
        self.username = username

    def to_dict(self):
        return {"id": self.user_id, "username": self.username}


class Room:
    """
    Represents a collaborative coding room.
    Maintains shared file state and all connected clients.
    """

    def __init__(self, room_id: str):
        self.room_id = room_id
        self.connections: Dict[str, Connection] = {}  # user_id -> Connection
        # Deep copy default files so rooms don't share state
        self.files: Dict[str, str] = dict(DEFAULT_FILES)

    def add_connection(self, conn: Connection):
        self.connections[conn.user_id] = conn
        logger.info(f"[Room {self.room_id}] User {conn.username} joined. Total: {len(self.connections)}")

    def remove_connection(self, user_id: str) -> Optional[Connection]:
        conn = self.connections.pop(user_id, None)
        if conn:
            logger.info(f"[Room {self.room_id}] User {conn.username} left. Total: {len(self.connections)}")
        return conn

    def get_users(self):
        return [c.to_dict() for c in self.connections.values()]

    def update_file(self, filename: str, content: str):
        """Last-write-wins: simply overwrite."""
        self.files[filename] = content

    def is_empty(self) -> bool:
        return len(self.connections) == 0

    async def broadcast(self, message: dict, exclude_user_id: Optional[str] = None):
        """Broadcast a JSON message to all connections (optionally excluding sender)."""
        data = json.dumps(message)
        dead = []
        for uid, conn in self.connections.items():
            if uid == exclude_user_id:
                continue
            try:
                await conn.websocket.send_text(data)
            except Exception as e:
                logger.warning(f"[Room {self.room_id}] Failed to send to {conn.username}: {e}")
                dead.append(uid)

        # Clean up dead connections
        for uid in dead:
            self.connections.pop(uid, None)

    async def send_to(self, user_id: str, message: dict):
        """Send a message to a specific user."""
        conn = self.connections.get(user_id)
        if conn:
            try:
                await conn.websocket.send_text(json.dumps(message))
            except Exception as e:
                logger.warning(f"[Room {self.room_id}] Failed to send to {user_id}: {e}")


class RoomManager:
    """
    Global manager for all active rooms.
    Thread-safe for asyncio (single-threaded event loop).
    """

    def __init__(self):
        self._rooms: Dict[str, Room] = {}

    def get_or_create_room(self, room_id: str) -> Room:
        if room_id not in self._rooms:
            self._rooms[room_id] = Room(room_id)
            logger.info(f"[Manager] Created room: {room_id}")
        return self._rooms[room_id]

    def get_room(self, room_id: str) -> Optional[Room]:
        return self._rooms.get(room_id)

    def delete_room(self, room_id: str):
        if room_id in self._rooms:
            del self._rooms[room_id]
            logger.info(f"[Manager] Deleted empty room: {room_id}")

    def cleanup_empty_rooms(self):
        empty = [rid for rid, r in self._rooms.items() if r.is_empty()]
        for rid in empty:
            self.delete_room(rid)

    @property
    def active_room_count(self) -> int:
        return len(self._rooms)


# Singleton
room_manager = RoomManager()
