import uuid
import json
import logging
from fastapi import WebSocket, WebSocketDisconnect
from .manager import room_manager, Connection

logger = logging.getLogger("codenest")


async def handle_websocket(websocket: WebSocket, room_id: str, username: str):
    """
    Full lifecycle handler for a WebSocket connection.
    Called once per connection from the FastAPI route.
    """
    await websocket.accept()

    user_id = str(uuid.uuid4())
    conn = Connection(websocket=websocket, user_id=user_id, username=username)

    # Get or create the room
    room = room_manager.get_or_create_room(room_id)
    room.add_connection(conn)

    try:
        # ── Send room state to the joining user ──────────────────
        await room.send_to(user_id, {
            "type": "room_state",
            "payload": {
                "roomId": room_id,
                "userId": user_id,
                "files": room.files,
                "users": room.get_users(),
            }
        })

        # ── Broadcast join event to everyone else ────────────────
        await room.broadcast(
            {
                "type": "user_joined",
                "payload": {
                    "user": conn.to_dict(),
                    "users": room.get_users(),
                }
            },
            exclude_user_id=user_id,
        )

        # ── Main message loop ────────────────────────────────────
        while True:
            raw = await websocket.receive_text()
            await _handle_message(room, conn, raw)

    except WebSocketDisconnect:
        logger.info(f"[WS] User {username} disconnected from room {room_id}")
    except Exception as e:
        logger.error(f"[WS] Unexpected error for {username} in {room_id}: {e}")
    finally:
        # ── Cleanup ──────────────────────────────────────────────
        room.remove_connection(user_id)

        # Broadcast leave event
        if not room.is_empty():
            await room.broadcast({
                "type": "user_left",
                "payload": {
                    "userId": user_id,
                    "username": username,
                    "users": room.get_users(),
                }
            })
        else:
            # Delete empty rooms to free memory
            room_manager.delete_room(room_id)


async def _handle_message(room, conn: Connection, raw: str):
    """Parse and route an incoming message from a client."""
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        logger.warning(f"[WS] Invalid JSON from {conn.username}")
        return

    msg_type = data.get("type")
    payload = data.get("payload", {})

    if msg_type == "code_update":
        filename = payload.get("filename", "")
        content = payload.get("content", "")

        if not filename:
            return

        # Last-write-wins: update shared state
        room.update_file(filename, content)

        # Broadcast to everyone else
        await room.broadcast(
            {
                "type": "code_update",
                "payload": {
                    "filename": filename,
                    "content": content,
                    "updatedBy": conn.username,
                }
            },
            exclude_user_id=conn.user_id,
        )

    elif msg_type == "ping":
        # Simple heartbeat response
        await room.send_to(conn.user_id, {"type": "pong", "payload": {}})

    else:
        logger.debug(f"[WS] Unknown message type '{msg_type}' from {conn.username}")
