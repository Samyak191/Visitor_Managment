from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.user import User
from app.schemas.meeting_room import MeetingRoomCreate, MeetingRoomResponse
from app.services import meeting_room_service

router = APIRouter(prefix="/meeting-rooms", tags=["Meeting Rooms"])


@router.post("/", response_model=MeetingRoomResponse)
def create_meeting_room(
    payload: MeetingRoomCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    return meeting_room_service.create_meeting_room(db, current_user.org_id, payload)


@router.get("/", response_model=list[MeetingRoomResponse])
def list_meeting_rooms(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return meeting_room_service.list_meeting_rooms(db, current_user.org_id)