from fastapi import APIRouter, HTTPException
from websocket.manager import room_manager

router = APIRouter(prefix="/api", tags=["rooms"])


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "active_rooms": room_manager.active_room_count,
    }


@router.get("/rooms/{room_id}")
async def get_room_info(room_id: str):
    room = room_manager.get_room(room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return {
        "roomId": room_id,
        "userCount": len(room.connections),
        "users": room.get_users(),
        "fileCount": len(room.files),
        "files": list(room.files.keys()),
    }


@router.get("/rooms")
async def list_rooms():
    rooms = []
    for rid, room in room_manager._rooms.items():
        rooms.append({
            "roomId": rid,
            "userCount": len(room.connections),
        })
    return {"rooms": rooms, "total": len(rooms)}
