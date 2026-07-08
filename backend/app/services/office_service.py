import uuid

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.office import Office
from app.schemas.office import OfficeCreate, OfficeUpdate


def create_office(db: Session, org_id: uuid.UUID, payload: OfficeCreate) -> Office:
    office = Office(org_id=org_id, **payload.model_dump())
    db.add(office)
    db.commit()
    db.refresh(office)
    return office


def get_office(db: Session, org_id: uuid.UUID, office_id: uuid.UUID) -> Office:
    office = (
        db.query(Office)
        .filter(Office.id == office_id, Office.org_id == org_id)
        .first()
    )
    if not office:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Office not found"
        )
    return office


def list_offices(db: Session, org_id: uuid.UUID) -> list[Office]:
    return db.query(Office).filter(Office.org_id == org_id).all()


def update_office(
    db: Session, org_id: uuid.UUID, office_id: uuid.UUID, payload: OfficeUpdate
) -> Office:
    office = get_office(db, org_id, office_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(office, field, value)
    db.commit()
    db.refresh(office)
    return office


def delete_office(db: Session, org_id: uuid.UUID, office_id: uuid.UUID) -> None:
    office = get_office(db, org_id, office_id)
    db.delete(office)
    db.commit()