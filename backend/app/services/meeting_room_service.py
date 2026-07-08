import uuid

from sqlalchemy.orm import Session

from app.models.meeting_room import MeetingRoom
from app.schemas.meeting_room import MeetingRoomCreate


def create_meeting_room(
    db: Session, org_id: uuid.UUID, payload: MeetingRoomCreate
) -> MeetingRoom:
    room = MeetingRoom(org_id=org_id, **payload.model_dump())
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


def list_meeting_rooms(db: Session, org_id: uuid.UUID) -> list[MeetingRoom]:
    return db.query(MeetingRoom).filter(MeetingRoom.org_id == org_id).all()