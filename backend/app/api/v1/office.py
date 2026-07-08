import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.user import User
from app.schemas.office import OfficeCreate, OfficeUpdate, OfficeResponse
from app.services import office_service

router = APIRouter(prefix="/offices", tags=["Offices"])


@router.post("/", response_model=OfficeResponse)
def create_office(
    payload: OfficeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    return office_service.create_office(db, current_user.org_id, payload)


@router.get("/", response_model=list[OfficeResponse])
def list_offices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return office_service.list_offices(db, current_user.org_id)


@router.get("/{office_id}", response_model=OfficeResponse)
def get_office(
    office_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return office_service.get_office(db, current_user.org_id, office_id)


@router.patch("/{office_id}", response_model=OfficeResponse)
def update_office(
    office_id: uuid.UUID,
    payload: OfficeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    return office_service.update_office(db, current_user.org_id, office_id, payload)


@router.delete("/{office_id}")
def delete_office(
    office_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    office_service.delete_office(db, current_user.org_id, office_id)
    return {"message": "Office deleted successfully"}