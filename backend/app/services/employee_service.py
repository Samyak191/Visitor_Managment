import uuid

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.employee import Employee
from app.schemas.employee import EmployeeCreate, EmployeeUpdate


def create_employee(
    db: Session, org_id: uuid.UUID, payload: EmployeeCreate
) -> Employee:
    existing = db.query(Employee).filter(Employee.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee with this email already exists",
        )

    employee = Employee(org_id=org_id, **payload.model_dump())
    db.add(employee)
    db.commit()
    db.refresh(employee)
    return employee


def get_employee(
    db: Session, org_id: uuid.UUID, employee_id: uuid.UUID
) -> Employee:
    employee = (
        db.query(Employee)
        .filter(Employee.id == employee_id, Employee.org_id == org_id)
        .first()
    )
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found"
        )
    return employee


def list_employees(
    db: Session, org_id: uuid.UUID, department: str | None = None
) -> list[Employee]:
    query = db.query(Employee).filter(Employee.org_id == org_id)
    if department:
        query = query.filter(Employee.department == department)
    return query.all()


def update_employee(
    db: Session, org_id: uuid.UUID, employee_id: uuid.UUID, payload: EmployeeUpdate
) -> Employee:
    employee = get_employee(db, org_id, employee_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(employee, field, value)
    db.commit()
    db.refresh(employee)
    return employee


def delete_employee(db: Session, org_id: uuid.UUID, employee_id: uuid.UUID) -> None:
    employee = get_employee(db, org_id, employee_id)
    db.delete(employee)
    db.commit()