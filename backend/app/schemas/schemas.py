from pydantic import BaseModel, EmailStr
from datetime import datetime


class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: str | None = None


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: int
    is_active: bool
    is_superuser: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ProjectBase(BaseModel):
    name: str
    description: str | None = None
    key: str


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    key: str | None = None


class ProjectResponse(ProjectBase):
    id: int
    owner_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ProjectMemberResponse(BaseModel):
    id: int
    project_id: int
    user_id: int
    role: str
    user: UserResponse

    class Config:
        from_attributes = True


class SprintBase(BaseModel):
    name: str
    goal: str | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None


class SprintCreate(SprintBase):
    pass


class SprintStatusUpdate(BaseModel):
    status: str


class SprintResponse(SprintBase):
    id: int
    project_id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class TaskBase(BaseModel):
    title: str
    description: str | None = None
    task_type: str = "task"
    status: str = "todo"
    priority: str = "medium"
    story_points: int | None = None


class TaskCreate(TaskBase):
    sprint_id: int | None = None
    assignee_id: int | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    task_type: str | None = None
    status: str | None = None
    priority: str | None = None
    story_points: int | None = None
    sprint_id: int | None = None
    assignee_id: int | None = None


class TaskStatusUpdate(BaseModel):
    status: str


class TaskResponse(TaskBase):
    id: int
    project_id: int
    sprint_id: int | None
    assignee_id: int | None
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    user_id: int | None = None