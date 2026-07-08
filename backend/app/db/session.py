#engine — actual connection to PostgreSQL.
#SessionLocal — creates a new database session each time we need one.
#Base — every table model (User, Organization, etc.) will inherit from this.
#get_db() — a function FastAPI will use to give each request its own database session, and always close it after, even if there's an error.
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings


engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()