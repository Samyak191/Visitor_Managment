from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.utils.qr_generator import generate_qr_code_base64
from app.schemas.visitor import QRCodeResponse
from app.db.session import get_db
from app.schemas.public import PublicOrgInfo, PublicEmployeeOption
from app.schemas.visitor import VisitorCreate, VisitorResponse
from app.services import organization_service, employee_service, visitor_service
import uuid
router = APIRouter(prefix="/public", tags=["Public"])


@router.get("/org/{slug}", response_model=PublicOrgInfo)
def get_org(slug: str, db: Session = Depends(get_db)):
    return organization_service.get_org_by_slug(db, slug)


@router.get("/org/{slug}/employees", response_model=list[PublicEmployeeOption])
def get_org_employees(slug: str, db: Session = Depends(get_db)):
    org = organization_service.get_org_by_slug(db, slug)
    return employee_service.list_employees(db, org.id)


@router.post("/org/{slug}/register", response_model=VisitorResponse)
def register_visitor_public(
    slug: str, payload: VisitorCreate, db: Session = Depends(get_db)
):
    org = organization_service.get_org_by_slug(db, slug)
    return visitor_service.create_visitor(db, org.id, payload)

@router.get("/visitor/{visitor_id}/qr", response_model=QRCodeResponse)
def get_visitor_qr_public(visitor_id: uuid.UUID, db: Session = Depends(get_db)):
    from app.models.visitor import Visitor
    from fastapi import HTTPException, status

    visitor = db.query(Visitor).filter(Visitor.id == visitor_id).first()
    if not visitor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Visitor not found"
        )

    return QRCodeResponse(
        qr_token=visitor.qr_token,
        qr_image_base64=generate_qr_code_base64(visitor.qr_token),
    )