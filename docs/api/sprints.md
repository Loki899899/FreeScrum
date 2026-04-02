# Sprints API

Manage sprints within projects.

## Base URL

```
http://localhost:8000/api/v1/projects/{project_id}/sprints
```

---

## List Sprints

Get all sprints in a project.

### Request

```
GET /api/v1/projects/{project_id}/sprints
Authorization: Bearer <token>
```

### Response

```json
[
  {
    "id": 1,
    "project_id": 1,
    "name": "Sprint 1",
    "goal": "Complete initial features",
    "start_date": null,
    "end_date": null,
    "status": "planning",
    "created_at": "2024-01-01T00:00:00"
  },
  {
    "id": 2,
    "project_id": 1,
    "name": "Sprint 2",
    "goal": "Bug fixes and polish",
    "start_date": null,
    "end_date": null,
    "status": "active",
    "created_at": "2024-01-08T00:00:00"
  }
]
```

### Status Values

| Status | Description |
|--------|-------------|
| planning | Sprint is being planned |
| active | Sprint is in progress |
| completed | Sprint has ended |
| cancelled | Sprint was cancelled |

---

## Create Sprint

Create a new sprint.

### Request

```
POST /api/v1/projects/{project_id}/sprints
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

```json
{
  "name": "Sprint 1",
  "goal": "Complete initial feature set"
}
```

| Field | Type | Required | Description |
|-------|------|---------|-------------|
| name | string | Yes | Sprint name |
| goal | string | No | Sprint objective |

### Response

```json
{
  "id": 1,
  "project_id": 1,
  "name": "Sprint 1",
  "goal": "Complete initial feature set",
  "start_date": null,
  "end_date": null,
  "status": "planning",
  "created_at": "2024-01-01T00:00:00"
}
```

---

## Get Sprint

Get details of a specific sprint.

### Request

```
GET /api/v1/projects/{project_id}/sprints/{sprint_id}
Authorization: Bearer <token>
```

### Response

```json
{
  "id": 1,
  "project_id": 1,
  "name": "Sprint 1",
  "goal": "Complete initial feature set",
  "start_date": null,
  "end_date": null,
  "status": "planning",
  "created_at": "2024-01-01T00:00:00"
}
```

---

## Update Sprint

Update sprint details.

### Request

```
PUT /api/v1/projects/{project_id}/sprints/{sprint_id}
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

```json
{
  "name": "Sprint 1 Updated",
  "goal": "Updated goal"
}
```

All fields are optional.

---

## Update Sprint Status

Update the sprint status.

### Request

```
PUT /api/v1/projects/{project_id}/sprints/{sprint_id}/status
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

```json
{
  "status": "active"
}
```

### Example

```bash
# Start a sprint
curl -X PUT http://localhost:8000/api/v1/projects/1/sprints/1/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "active"}'

# Complete a sprint
curl -X PUT http://localhost:8000/api/v1/projects/1/sprints/1/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

---

## Delete Sprint

Delete a sprint.

### Request

```
DELETE /api/v1/projects/{project_id}/sprints/{sprint_id}
Authorization: Bearer <token>
```

### Status Codes

| Code | Description |
|------|-------------|
| 204 | Sprint deleted |
| 404 | Sprint not found |
