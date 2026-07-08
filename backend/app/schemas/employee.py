import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr


class EmployeeCreate(BaseModel):
    office_id: uuid.UUID | None = None
    user_id: uuid.UUID | None = None
    manager_id: uuid.UUID | None = None
    full_name: str
    email: EmailStr
    phone: str | None = None
    department: str | None = None
    designation: str | None = None
    photo_url: str | None = None
    emergency_contact_name: str | None = None
    emergency_contact_phone: str | None = None


class EmployeeUpdate(BaseModel):
    office_id: uuid.UUID | None = None
    manager_id: uuid.UUID | None = None
    full_name: str | None = None
    phone: str | None = None
    department: str | None = None
    designation: str | None = None
    photo_url: str | None = None
    status: str | None = None
    emergency_contact_name: str | None = None
    emergency_contact_phone: str | None = None


class EmployeeResponse(BaseModel):
    id: uuid.UUID
    org_id: uuid.UUID
    office_id: uuid.UUID | None
    user_id: uuid.UUID | None
    manager_id: uuid.UUID | None
    full_name: str
    email: str
    phone: str | None
    department: str | None
    designation: str | None
    photo_url: str | None
    status: str
    emergency_contact_name: str | None
    emergency_contact_phone: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True