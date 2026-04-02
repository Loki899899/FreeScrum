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
python -m uvicorn app.main:app --reload  # API server (localhost:8000)
python -m alembic upgrade head           # Run migrations
python -m alembic revision --autogenerate # Create migration
python -m pytest tests/ -v              # Run tests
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

## shadcn/ui v4 Notes (base-ui)

shadcn/ui v4 uses @base-ui-components instead of Radix primitives. Key differences:

1. **No `asChild` prop** - Use direct primitives or create wrapper components
2. **No `forceMount` prop** - Remove from Dialog/DropdownMenu components
3. **No `delayDuration` on Tooltip** - Remove from Tooltip component
4. **Select onValueChange** - Value can be null, use `value as Type` casting
5. **StyledLink pattern** - Use `buttonVariants` with `cn()` for styled links

Example StyledLink component:
```tsx
function StyledLink({ href, variant, size, className, children }) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant, size }), className)}>
      {children}
    </Link>
  );
}
```

## Next Steps

1. Connect frontend to backend (set up database, test API integration)
2. Add sprint date picker (start/end dates)
3. Add task detail view/modal
4. Implement drag-and-drop for Kanban board

## Documentation

When adding new features, ALWAYS update the documentation in `docs/` folder:

1. **Feature docs** (`docs/features/`) - Document user-facing features
2. **API docs** (`docs/api/`) - Document API endpoints
3. **Architecture docs** (`docs/architecture/`) - Document system design

See `docs/README.md` for the documentation structure.

### Documentation Checklist for New Features

- [ ] Add feature documentation in `docs/features/{feature}.md`
- [ ] Add API documentation in `docs/api/{endpoint}.md`
- [ ] Update `docs/README.md` with new feature link
- [ ] Update `ROADMAP.md` to mark feature as complete