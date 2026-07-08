import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.visitor import Visitor
from app.schemas.visitor import VisitorCreate, VisitorUpdate
from app.utils.qr_generator import generate_qr_token


def create_visitor(db: Session, org_id: uuid.UUID, payload: VisitorCreate) -> Visitor:
    if not payload.consent_given:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Visitor consent is required to proceed with registration",
        )

    data = payload.model_dump()
    data["consent_timestamp"] = datetime.now(timezone.utc)
    data["qr_token"] = generate_qr_token()

    visitor = Visitor(org_id=org_id, **data)
    db.add(visitor)
    db.commit()
    db.refresh(visitor)
    return visitor


def get_visitor(db: Session, org_id: uuid.UUID, visitor_id: uuid.UUID) -> Visitor:
    visitor = (
        db.query(Visitor)
        .filter(Visitor.id == visitor_id, Visitor.org_id == org_id)
        .first()
    )
    if not visitor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Visitor not found"
        )
    return visitor


def list_visitors(
    db: Session, org_id: uuid.UUID, status_filter: str | None = None
) -> list[Visitor]:
    query = db.query(Visitor).filter(Visitor.org_id == org_id)
    if status_filter:
        query = query.filter(Visitor.status == status_filter)
    return query.order_by(Visitor.created_at.desc()).all()


def update_visitor(
    db: Session, org_id: uuid.UUID, visitor_id: uuid.UUID, payload: VisitorUpdate
) -> Visitor:
    visitor = get_visitor(db, org_id, visitor_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(visitor, field, value)
    db.commit()
    db.refresh(visitor)
    return visitor


def check_in_visitor(db: Session, org_id: uuid.UUID, qr_token: str) -> Visitor:
    visitor = (
        db.query(Visitor)
        .filter(Visitor.qr_token == qr_token, Visitor.org_id == org_id)
        .first()
    )
    if not visitor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid QR code or visitor not found",
        )
    if visitor.status == "checked_in":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Visitor is already checked in",
        )
    if visitor.status == "cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This visit has been cancelled",
        )

    visitor.status = "checked_in"
    visitor.checked_in_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(visitor)
    return visitor


def check_out_visitor(db: Session, org_id: uuid.UUID, visitor_id: uuid.UUID) -> Visitor:
    visitor = get_visitor(db, org_id, visitor_id)
    if visitor.status != "checked_in":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Visitor must be checked in before checking out",
        )

    visitor.status = "checked_out"
    visitor.checked_out_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(visitor)
    return visitor