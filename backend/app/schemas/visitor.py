import uuid
from datetime import datetime

from pydantic import BaseModel


class VisitorCreate(BaseModel):
    host_employee_id: uuid.UUID
    meeting_room_id: uuid.UUID | None = None
    visitor_type: str
    full_name: str
    company_name: str | None = None
    mobile: str
    email: str | None = None
    purpose: str | None = None
    vehicle_number: str | None = None
    expected_duration_minutes: int | None = None
    consent_given: bool


class VisitorUpdate(BaseModel):
    status: str | None = None
    meeting_room_id: uuid.UUID | None = None


class VisitorResponse(BaseModel):
    id: uuid.UUID
    org_id: uuid.UUID
    host_employee_id: uuid.UUID
    meeting_room_id: uuid.UUID | None
    visitor_type: str
    full_name: str
    company_name: str | None
    mobile: str
    email: str | None
    purpose: str | None
    vehicle_number: str | None
    expected_duration_minutes: int | None
    status: str
    consent_given: bool
    consent_timestamp: datetime | None
    created_at: datetime
    updated_at: datetime
    qr_token: str | None
    checked_in_at: datetime | None
    checked_out_at: datetime | None

    class Config:
        from_attributes = True

class QRCodeResponse(BaseModel):
    qr_token: str
    qr_image_base64: str


class CheckInRequest(BaseModel):
    qr_token: str

    