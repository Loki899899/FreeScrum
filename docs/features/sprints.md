# Sprints

Sprints are time-boxed iterations where work items (tasks) are completed. They help teams organize and track their work in manageable chunks.

## Features

- Create sprints with name and goal
- Sprint status lifecycle: planning → active → completed
- View all sprints in a project
- Sprint board showing tasks organized by status

## Sprint Status

| Status | Description |
|--------|-------------|
| planning | Sprint is being planned, tasks can be added |
| active | Sprint is in progress |
| completed | Sprint has ended |
| cancelled | Sprint was cancelled |

## How to Use

### Create a Sprint

1. Navigate to a project's detail page
2. Click "Create Sprint"
3. Fill in sprint details:
   - **Name**: Sprint identifier (e.g., "Sprint 1", "Sprint 2")
   - **Goal**: What you aim to achieve (optional)
4. Click "Create Sprint"

### Sprint Board

1. Click on any sprint card or "Open Board"
2. View tasks organized in columns:
   - **To Do**: Tasks not yet started
   - **In Progress**: Tasks currently being worked on
   - **Review**: Tasks awaiting review
   - **Done**: Completed tasks

### Sprint Lifecycle

1. **Planning Phase**: Create sprint, add tasks from backlog
2. **Start Sprint**: When work begins, status changes to "active"
3. **Work Phase**: Team works on tasks, updating statuses
4. **Complete Sprint**: When all work is done, status changes to "completed"

## Sprint Data

| Field | Type | Description |
|-------|------|-------------|
| id | integer | Unique sprint identifier |
| project_id | integer | Associated project ID |
| name | string | Sprint name |
| goal | string | Sprint objective (optional) |
| start_date | datetime | Sprint start date (future feature) |
| end_date | datetime | Sprint end date (future feature) |
| status | string | Current status |
| created_at | datetime | Creation timestamp |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/projects/{id}/sprints` | List project sprints |
| POST | `/api/v1/projects/{id}/sprints` | Create sprint |
| GET | `/api/v1/projects/{id}/sprints/{sprint_id}` | Get sprint details |
| PUT | `/api/v1/projects/{id}/sprints/{sprint_id}` | Update sprint |
| PUT | `/api/v1/projects/{id}/sprints/{sprint_id}/status` | Update sprint status |
| DELETE | `/api/v1/projects/{id}/sprints/{sprint_id}` | Delete sprint |

### Creating a Sprint

```bash
curl -X POST http://localhost:8000/api/v1/projects/1/sprints \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "Sprint 1", "goal": "Complete initial feature set"}'
```

### Updating Sprint Status

```bash
curl -X PUT http://localhost:8000/api/v1/projects/1/sprints/1/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "active"}'
```
