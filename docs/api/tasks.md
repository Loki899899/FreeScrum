# Tasks API

Manage tasks within projects.

## Base URL

```
http://localhost:8000/api/v1/projects/{project_id}/tasks
```

---

## List Tasks

Get all tasks in a project.

### Request

```
GET /api/v1/projects/{project_id}/tasks
Authorization: Bearer <token>
```

### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| sprint_id | integer | Filter by sprint |

### Examples

```bash
# All tasks
curl http://localhost:8000/api/v1/projects/1/tasks \
  -H "Authorization: Bearer <token>"

# Tasks in a specific sprint
curl "http://localhost:8000/api/v1/projects/1/tasks?sprint_id=1" \
  -H "Authorization: Bearer <token>"

# Backlog tasks (no sprint)
# Note: Filter in application code where sprint_id is null
```

### Response

```json
[
  {
    "id": 1,
    "project_id": 1,
    "sprint_id": 1,
    "title": "Implement login",
    "description": "Add login functionality",
    "task_type": "task",
    "status": "todo",
    "priority": "high",
    "story_points": 3,
    "assignee_id": 2,
    "created_at": "2024-01-01T00:00:00"
  },
  {
    "id": 2,
    "project_id": 1,
    "sprint_id": null,
    "title": "Setup database",
    "description": null,
    "task_type": "task",
    "status": "todo",
    "priority": "medium",
    "story_points": 5,
    "assignee_id": null,
    "created_at": "2024-01-01T00:00:00"
  }
]
```

---

## Task Properties

| Property | Type | Values | Default |
|----------|------|--------|---------|
| task_type | string | task, bug, story, epic | task |
| status | string | todo, in_progress, review, done | todo |
| priority | string | low, medium, high, critical | medium |
| story_points | integer | 1, 2, 3, 5, 8, etc. | null |
| assignee_id | integer | User ID | null |
| sprint_id | integer | Sprint ID | null |

---

## Create Task

Create a new task.

### Request

```
POST /api/v1/projects/{project_id}/tasks
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

```json
{
  "title": "Implement user authentication",
  "description": "Add login and registration",
  "task_type": "task",
  "priority": "high",
  "story_points": 5,
  "sprint_id": 1,
  "assignee_id": 2
}
```

| Field | Type | Required | Description |
|-------|------|---------|-------------|
| title | string | Yes | Task title |
| description | string | No | Task description |
| task_type | string | No | Type (default: task) |
| priority | string | No | Priority (default: medium) |
| story_points | integer | No | Effort estimate |
| sprint_id | integer | No | Sprint assignment |
| assignee_id | integer | No | Assignee user ID |

### Response

```json
{
  "id": 3,
  "project_id": 1,
  "sprint_id": 1,
  "title": "Implement user authentication",
  "description": "Add login and registration",
  "task_type": "task",
  "status": "todo",
  "priority": "high",
  "story_points": 5,
  "assignee_id": 2,
  "created_at": "2024-01-03T00:00:00"
}
```

---

## Get Task

Get details of a specific task.

### Request

```
GET /api/v1/projects/{project_id}/tasks/{task_id}
Authorization: Bearer <token>
```

### Response

```json
{
  "id": 1,
  "project_id": 1,
  "sprint_id": 1,
  "title": "Implement login",
  "description": "Add login functionality",
  "task_type": "task",
  "status": "todo",
  "priority": "high",
  "story_points": 3,
  "assignee_id": 2,
  "created_at": "2024-01-01T00:00:00"
}
```

---

## Update Task

Update task details.

### Request

```
PUT /api/v1/projects/{project_id}/tasks/{task_id}
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

All fields are optional:

```json
{
  "title": "Updated title",
  "description": "Updated description",
  "task_type": "bug",
  "status": "in_progress",
  "priority": "critical",
  "story_points": 8,
  "assignee_id": 3,
  "sprint_id": 2
}
```

---

## Update Task Status

Quick endpoint to update only the status.

### Request

```
PUT /api/v1/projects/{project_id}/tasks/{task_id}/status
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

```json
{
  "status": "in_progress"
}
```

### Example

```bash
curl -X PUT http://localhost:8000/api/v1/projects/1/tasks/1/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "done"}'
```

---

## Delete Task

Delete a task.

### Request

```
DELETE /api/v1/projects/{project_id}/tasks/{task_id}
Authorization: Bearer <token>
```

### Status Codes

| Code | Description |
|------|-------------|
| 204 | Task deleted |
| 404 | Task not found |
