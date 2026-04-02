# Tasks

Tasks are the fundamental work items in FreeScrum. They can belong to a sprint or exist in the backlog.

## Task Properties

| Property | Description | Options |
|----------|-------------|---------|
| Title | Brief description of the task | Required |
| Description | Detailed explanation | Optional |
| Type | Category of work | task, bug, story, epic |
| Status | Current state | todo, in_progress, review, done |
| Priority | Urgency level | low, medium, high, critical |
| Story Points | Effort estimate | Number (1, 2, 3, 5, 8, etc.) |
| Assignee | Team member responsible | Any project member |
| Sprint | Which sprint this belongs to | Sprint or backlog |

## Task Types

| Type | Icon | Use Case |
|------|------|----------|
| Task | Circle | General work item |
| Bug | Bug | Bug fix or issue |
| Story | File | User story with acceptance criteria |
| Epic | Layers | Large feature requiring breakdown |

## Priority Levels

| Priority | Color | Use Case |
|----------|-------|----------|
| Low | Gray | Nice to have, no rush |
| Medium | Yellow | Normal priority |
| High | Orange | Important, should address soon |
| Critical | Red | Urgent, blocking other work |

## How to Use

### Create a Task

1. Navigate to a Sprint Board or Backlog
2. Click "Add Task" button
3. Fill in task details:
   - **Title**: What needs to be done
   - **Description**: Additional details (optional)
   - **Type**: Task, Bug, Story, or Epic
   - **Priority**: Low, Medium, High, or Critical
   - **Story Points**: Effort estimate (optional)
4. Click "Create Task"

### Edit a Task

1. Click on any task card or row
2. Task detail modal opens with all fields
3. Make changes to any field
4. Click "Save" to apply changes

### Delete a Task

1. Open task detail modal
2. Click delete icon (trash)
3. Confirm deletion when prompted

### Assign a Task

1. Open task detail modal
2. Find "Assignee" dropdown
3. Select a team member
4. Click "Save"

## Task Data

| Field | Type | Description |
|-------|------|-------------|
| id | integer | Unique task identifier |
| project_id | integer | Associated project ID |
| sprint_id | integer | Associated sprint (null if in backlog) |
| title | string | Task title |
| description | string | Detailed description |
| task_type | string | Type: task, bug, story, epic |
| status | string | Status: todo, in_progress, review, done |
| priority | string | Priority: low, medium, high, critical |
| story_points | integer | Effort estimate |
| assignee_id | integer | Assigned user ID |
| created_at | datetime | Creation timestamp |

## Task ID Format

Tasks are identified by project key + ID:
- Example: "WEB-1", "WEB-2", "API-15"
- Format: `{PROJECT_KEY}-{TASK_ID}`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/projects/{id}/tasks` | List project tasks |
| GET | `/api/v1/projects/{id}/tasks?sprint_id={id}` | List sprint tasks |
| POST | `/api/v1/projects/{id}/tasks` | Create task |
| GET | `/api/v1/projects/{id}/tasks/{task_id}` | Get task details |
| PUT | `/api/v1/projects/{id}/tasks/{task_id}` | Update task |
| PUT | `/api/v1/projects/{id}/tasks/{task_id}/status` | Update task status |
| DELETE | `/api/v1/projects/{id}/tasks/{task_id}` | Delete task |

### Creating a Task

```bash
curl -X POST http://localhost:8000/api/v1/projects/1/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement user login",
    "description": "Add login functionality with email and password",
    "task_type": "task",
    "priority": "high",
    "sprint_id": 1
  }'
```

### Updating Task Status

```bash
curl -X PUT http://localhost:8000/api/v1/projects/1/tasks/1/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```
