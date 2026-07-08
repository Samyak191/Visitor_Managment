from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.v1.auth import router as auth_router
from app.api.v1.office import router as office_router
from app.api.v1.employee import router as employee_router
from app.api.v1.meeting_room import router as meeting_room_router
from app.api.v1.visitor import router as visitor_router
from app.api.v1.public import router as public_router

app = FastAPI(title=settings.APP_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(office_router, prefix="/api/v1")
app.include_router(employee_router, prefix="/api/v1")
app.include_router(meeting_room_router, prefix="/api/v1")
app.include_router(visitor_router, prefix="/api/v1")
app.include_router(public_router, prefix="/api/v1")


@app.get("/health")
def health_check():
    return {"status": "ok", "app": settings.APP_NAME}