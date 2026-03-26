# FreeScrum Development Guide

## Commit Convention

Use conventional commit format:
- `feat:` - New features or functionality
- `update:` - Updates to existing features
- `chore:` - Maintenance, dependencies, tooling
- `refc:` - Code refactoring
- `fix:` - Bug fixes

Format:
```
feat: add user authentication

Changes:
- Add JWT auth endpoints
- Create user model and schemas
- Add password hashing utilities
```

## Tech Stack

### Frontend
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- @tanstack/react-query (data fetching)
- Zustand (state management)
- react-hook-form (forms)

### Backend
- FastAPI 0.135
- SQLAlchemy 2.0
- Pydantic 2
- PostgreSQL
- JWT authentication

## Commands

### Frontend
```bash
cd frontend
npm run dev      # Development server (localhost:3000)
npm run build    # Production build
npm run lint     # Run ESLint
npm run test     # Run tests in watch mode
npm run test:run # Run tests once
npm run test:coverage  # Run tests with coverage
```

### Backend
```bash
cd backend
uvicorn app.main:app --reload  # API server (localhost:8000)
alembic upgrade head           # Run migrations
alembic revision --autogenerate # Create migration
```

## Project Structure

```
freescrum/
├── frontend/              # Next.js application
│   ├── src/app/          # App Router pages
│   ├── src/components/   # React components
│   ├── src/lib/          # Utilities, API client
│   ├── src/hooks/        # Custom hooks
│   ├── src/stores/       # Zustand stores
│   └── src/types/        # TypeScript types
│
├── backend/               # FastAPI application
│   ├── app/api/          # API routes
│   ├── app/core/         # Config, security
│   ├── app/models/       # SQLAlchemy models
│   ├── app/schemas/      # Pydantic schemas
│   └── alembic/          # Database migrations
│
└── README.md
```

## Development Notes

- Always run `npm run build` before committing frontend changes
- Test backend imports with `python -c "from app.main import app"`
- Use environment variables from `.env` files (see README.md)
- Ensure CORS_ORIGINS in backend config includes frontend URL