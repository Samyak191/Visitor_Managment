import uuid

from pydantic import BaseModel


class PublicEmployeeOption(BaseModel):
    id: uuid.UUID
    full_name: str
    department: str | None

    class Config:
        from_attributes = True


class PublicOrgInfo(BaseModel):
    id: uuid.UUID
    name: str
    slug: str

    class Config:
        from_attributes = True