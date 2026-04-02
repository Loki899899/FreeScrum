# FreeScrum

<p align="center">
  <a href="https://github.com/freescrum/freescrum">
    <img src="https://img.shields.io/github/license/freescrum/freescrum" alt="License">
  </a>
  <a href="https://github.com/freescrum/freescrum/stargazers">
    <img src="https://img.shields.io/github/stars/freescrum/freescrum" alt="Stars">
  </a>
  <a href="https://github.com/freescrum/freescrum/issues">
    <img src="https://img.shields.io/github/issues/freescrum/freescrum" alt="Issues">
  </a>
</p>

Open source scrum and task management tool for agile teams.

## Features

- **Sprint Management** - Create, plan, and track sprints with ease
- **Backlog Management** - Prioritize and manage product backlog
- **Kanban Boards** - Visualize work with drag-and-drop task boards
- **User Stories** - Create and breakdown user stories with acceptance criteria
- **Task Management** - Track tasks, subtasks, and time estimates
- **Team Collaboration** - Assign tasks, comment, and collaborate with team members
- **Burndown Charts** - Visualize sprint progress with burndown charts
- **Role-Based Access** - Manage team roles and permissions

## Tech Stack

### Frontend
- [Next.js 16](https://nextjs.org/) - React framework with App Router
- [React 19](https://react.dev/) - UI library
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Tailwind CSS 4](https://tailwindcss.com/) - Styling
- [@tanstack/react-query](https://tanstack.com/query) - Data fetching
- [Zustand](https://zustand-demo.surge.sh/) - State management
- [React Hook Form](https://react-hook-form.com/) - Form handling

### Backend
- [FastAPI 0.135](https://fastapi.tiangolo.com/) - Modern Python web framework
- [SQLAlchemy 2.0](https://www.sqlalchemy.org/) - SQL toolkit and ORM
- [Pydantic 2](https://pydantic.dev/) - Data validation
- [Python-Jose](https://python-jose.readthedocs.io/) - JWT authentication
- [Uvicorn](https://www.uvicorn.org/) - ASGI server

### Database
- [PostgreSQL](https://www.postgresql.org/) - Primary database
- [Redis](https://redis.io/) - Caching and sessions

## Getting Started

### Prerequisites

- Node.js 20+
- Python 3.11+

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/freescrum/freescrum.git
   cd freescrum
   ```

2. **Backend Setup**
   ```bash
   cd backend
   
   # Create virtual environment
   python -m venv venv
   source venv/bin/activate  # Linux/Mac
   # or: venv\Scripts\activate  # Windows
   
   # Install dependencies
   pip install -r requirements.txt
   
   # Run database migrations (creates SQLite database)
   python -m alembic upgrade head
   
   # Start the backend server
   python -m uvicorn app.main:app --reload
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   
   # Install dependencies
   npm install
   
   # Start the development server
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - API Docs: http://localhost:8000/docs

### Environment Variables

#### Backend (.env)
```env
DATABASE_URL=sqlite:///./freescrum.db
SECRET_KEY=your-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS=["http://localhost:3000"]
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Project Structure

```
freescrum/
├── frontend/               # Next.js application
│   ├── app/               # App Router pages
│   ├── components/        # React components
│   ├── hooks/             # Custom hooks
│   ├── lib/               # Utilities and API client
│   ├── stores/            # Zustand stores
│   └── types/             # TypeScript types
│
├── backend/               # FastAPI application
│   ├── app/
│   │   ├── api/          # API routes
│   │   ├── core/         # Configuration
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/    # Business logic
│   │   └── db/          # Database setup
│   ├── alembic/          # Database migrations
│   └── requirements.txt
│
└── README.md
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License