# FreeScrum Documentation

Welcome to the FreeScrum documentation. This is an open-source scrum and task management tool for agile teams.

## Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+

### Installation

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
python -m alembic upgrade head

# Frontend
cd frontend
npm install
```

### Running the Application

```bash
# Backend (in backend folder)
python -m uvicorn app.main:app --reload

# Frontend (in frontend folder)
npm run dev
```

- Frontend: http://localhost:3000
- API Docs: http://localhost:8000/docs

---

## Features

- [Authentication](features/authentication.md) - User registration, login, session management
- [Projects](features/projects.md) - Create and manage projects
- [Members](features/members.md) - Add and manage team members
- [Sprints](features/sprints.md) - Sprint lifecycle management
- [Tasks](features/tasks.md) - Task creation, editing, and assignment
- [Backlog](features/backlog.md) - Product backlog management
- [Kanban Board](features/kanban.md) - Visual task management

---

## API Reference

- [Authentication Endpoints](api/auth.md)
- [Project Endpoints](api/projects.md)
- [Sprint Endpoints](api/sprints.md)
- [Task Endpoints](api/tasks.md)

---

## Architecture

- [System Overview](architecture/overview.md)
- [Frontend Structure](architecture/frontend.md)
- [Backend Structure](architecture/backend.md)
- [Database Schema](architecture/database.md)

---

## Contributing

When adding new features, please update the relevant documentation in the `docs/` folder.
