from fastapi import APIRouter
from app.api.v1.endpoints import auth, projects, sprints, tasks

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(sprints.router, prefix="/projects/{project_id}/sprints", tags=["sprints"])
api_router.include_router(tasks.router, prefix="/projects/{project_id}/tasks", tags=["tasks"])