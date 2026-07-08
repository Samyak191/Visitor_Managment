import uuid
from datetime import datetime

from pydantic import BaseModel


class MeetingRoomCreate(BaseModel):
    office_id: uuid.UUID | None = None
    name: str
    capacity: int | None = None


class MeetingRoomResponse(BaseModel):
    id: uuid.UUID
    org_id: uuid.UUID
    office_id: uuid.UUID | None
    name: str
    capacity: int | None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True