# Architecture Overview

FreeScrum is built with a modern, full-stack architecture.

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **UI Components**: shadcn/ui (base-ui)

### Backend
- **Framework**: FastAPI 0.135
- **Language**: Python 3.11+
- **ORM**: SQLAlchemy 2.0
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **Authentication**: JWT (python-jose)

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │ Next.js │  │ Zustand  │  │TanStack  │  │ shadcn/ui│     │
│  │   App   │  │  Store   │  │  Query   │  │Components│     │
│  └────┬────┘  └────┬────┘  └────┬────┘  └──────────┘     │
│       │              │            │                         │
│       └──────────────┴────────────┘                         │
│                        │                                     │
│                   API Client                                 │
└────────────────────────┼────────────────────────────────────┘
                         │ HTTP/REST
┌────────────────────────┼────────────────────────────────────┐
│                        │         Backend                      │
│                   FastAPI Server                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │   Auth   │  │ Projects │  │ Sprints  │  │  Tasks   │     │
│  │ Endpoints│  │ Endpoints│  │ Endpoints│  │ Endpoints│     │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘     │
│       │              │            │            │              │
│       └──────────────┴────────────┴────────────┘              │
│                        │                                     │
│                   SQLAlchemy ORM                              │
└────────────────────────┼────────────────────────────────────┘
                         │
┌────────────────────────┼────────────────────────────────────┐
│                        │         Database                    │
│                   SQLite / PostgreSQL                        │
└─────────────────────────────────────────────────────────────┘
```

## Authentication Flow

```
User Login
    │
    ▼
Frontend ──POST /auth/login──► Backend
    │                               │
    │    ◄─── JWT Token ───────────┘
    │
    ▼
Store Token in localStorage
    │
    ▼
API Requests include Bearer Token
    │
    ▼
Backend validates token, returns data
```

## Data Flow

### Fetching Data
```
Component mounts
    │
    ▼
TanStack Query fetches data
    │
    ▼
Backend processes request
    │
    ▼
SQLAlchemy queries database
    │
    ▼
Response cached and returned
```

### Mutations
```
User action triggers mutation
    │
    ▼
TanStack Query.mutate()
    │
    ▼
API call to backend
    │
    ▼
Database updated
    │
    ▼
Query cache invalidated
    │
    ▼
UI re-renders with new data
```
