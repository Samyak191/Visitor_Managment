import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.visitor import VisitorCreate, VisitorUpdate, VisitorResponse
from app.services import visitor_service
from app.core.deps import require_role
from app.schemas.visitor import QRCodeResponse, CheckInRequest
from app.utils.qr_generator import generate_qr_code_base64

router = APIRouter(prefix="/visitors", tags=["Visitors"])


@router.post("/", response_model=VisitorResponse)
def create_visitor(
    payload: VisitorCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "receptionist", "employee")),
):
    return visitor_service.create_visitor(db, current_user.org_id, payload)


@router.get("/", response_model=list[VisitorResponse])
def list_visitors(
    status_filter: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return visitor_service.list_visitors(db, current_user.org_id, status_filter)


@router.get("/{visitor_id}", response_model=VisitorResponse)
def get_visitor(
    visitor_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return visitor_service.get_visitor(db, current_user.org_id, visitor_id)


@router.patch("/{visitor_id}", response_model=VisitorResponse)
def update_visitor(
    visitor_id: uuid.UUID,
    payload: VisitorUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return visitor_service.update_visitor(db, current_user.org_id, visitor_id, payload)

@router.get("/{visitor_id}/qr", response_model=QRCodeResponse)
def get_visitor_qr(
    visitor_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    visitor = visitor_service.get_visitor(db, current_user.org_id, visitor_id)
    return QRCodeResponse(
        qr_token=visitor.qr_token,
        qr_image_base64=generate_qr_code_base64(visitor.qr_token),
    )


@router.post("/check-in", response_model=VisitorResponse)
def check_in(
    payload: CheckInRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "receptionist", "employee")),
):
    return visitor_service.check_in_visitor(db, current_user.org_id, payload.qr_token)


@router.post("/{visitor_id}/check-out", response_model=VisitorResponse)
def check_out(
    visitor_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "receptionist", "employee")),
):
    return visitor_service.check_out_visitor(db, current_user.org_id, visitor_id)