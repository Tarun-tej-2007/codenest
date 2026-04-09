from pydantic import BaseModel
from typing import Dict, Optional, Any


class UserInfo(BaseModel):
    id: str
    username: str


class CodeUpdatePayload(BaseModel):
    filename: str
    content: str


class WSMessage(BaseModel):
    type: str
    payload: Dict[str, Any]
