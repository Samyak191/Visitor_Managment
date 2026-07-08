import uuid

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.organization import Organization


def get_org_by_slug(db: Session, slug: str) -> Organization:
    org = db.query(Organization).filter(Organization.slug == slug).first()
    if not org:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found"
        )
    return org