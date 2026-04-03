# Projects API

Manage projects and project members.

## Base URL

```
http://localhost:8000/api/v1/projects
```

## Authentication

All endpoints require authentication.

---

## List Projects

Get all projects the user is a member of.

### Request

```
GET /api/v1/projects
Authorization: Bearer <token>
```

### Response

```json
[
  {
    "id": 1,
    "name": "Website Redesign",
    "key": "WR",
    "description": "Complete website overhaul",
    "owner_id": 1,
    "created_at": "2024-01-01T00:00:00"
  },
  {
    "id": 2,
    "name": "Mobile App",
    "key": "MA",
    "description": "iOS and Android app",
    "owner_id": 1,
    "created_at": "2024-01-02T00:00:00"
  }
]
```

---

## Create Project

Create a new project.

### Request

```
POST /api/v1/projects
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

```json
{
  "name": "New Project",
  "key": "NP",
  "description": "Project description"
}
```

| Field | Type | Required | Description |
|-------|------|---------|-------------|
| name | string | Yes | Project name |
| key | string | Yes | Unique key (2-10 chars) |
| description | string | No | Project description |

### Response

```json
{
  "id": 3,
  "name": "New Project",
  "key": "NP",
  "description": "Project description",
  "owner_id": 1,
  "created_at": "2024-01-03T00:00:00"
}
```

### Status Codes

| Code | Description |
|------|-------------|
| 201 | Project created |
| 400 | Key already exists |

---

## Get Project

Get details of a specific project.

### Request

```
GET /api/v1/projects/{project_id}
Authorization: Bearer <token>
```

### Response

```json
{
  "id": 1,
  "name": "Website Redesign",
  "key": "WR",
  "description": "Complete website overhaul",
  "owner_id": 1,
  "created_at": "2024-01-01T00:00:00"
}
```

### Status Codes

| Code | Description |
|------|-------------|
| 200 | Project returned |
| 404 | Project not found or not a member |

---

## Delete Project

Delete a project (owner only). This will cascade delete all sprints and tasks.

### Request

```
DELETE /api/v1/projects/{project_id}
Authorization: Bearer <token>
```

### Status Codes

| Code | Description |
|------|-------------|
| 204 | Project deleted (with all sprints and tasks) |
| 403 | Not authorized |
| 404 | Project not found |

---

## Update Project

Update project details (owner or admin only).

### Request

```
PUT /api/v1/projects/{project_id}
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

```json
{
  "name": "Updated Project Name",
  "key": "UPN",
  "description": "Updated description"
}
```

| Field | Type | Required | Description |
|-------|------|---------|-------------|
| name | string | No | New project name |
| key | string | No | New unique key (2-10 chars) |
| description | string | No | New description |

### Response

```json
{
  "id": 1,
  "name": "Updated Project Name",
  "key": "UPN",
  "description": "Updated description",
  "owner_id": 1,
  "created_at": "2024-01-01T00:00:00"
}
```

### Status Codes

| Code | Description |
|------|-------------|
| 200 | Project updated |
| 400 | Key already exists |
| 403 | Not authorized |
| 404 | Project not found |

---

## List Members

Get all members of a project.

### Request

```
GET /api/v1/projects/{project_id}/members
Authorization: Bearer <token>
```

### Response

```json
[
  {
    "id": 1,
    "project_id": 1,
    "user_id": 1,
    "role": "owner",
    "user": {
      "id": 1,
      "email": "owner@example.com",
      "username": "projectowner",
      "full_name": "Project Owner"
    }
  },
  {
    "id": 2,
    "project_id": 1,
    "user_id": 2,
    "role": "member",
    "user": {
      "id": 2,
      "email": "member@example.com",
      "username": "teammember",
      "full_name": "Team Member"
    }
  }
]
```

---

## Add Member

Add a user to the project by username.

### Request

```
POST /api/v1/projects/{project_id}/members
Authorization: Bearer <token>
Content-Type: application/json
```

### Body

```json
{
  "username": "newmember"
}
```

### Response

```json
{
  "id": 3,
  "project_id": 1,
  "user_id": 3,
  "role": "member",
  "user": {
    "id": 3,
    "email": "new@example.com",
    "username": "newmember",
    "full_name": "New Member"
  }
}
```

### Status Codes

| Code | Description |
|------|-------------|
| 201 | Member added |
| 400 | User is already a member |
| 403 | Not authorized to add members |
| 404 | User or project not found |

---

## Remove Member

Remove a user from the project (owner or admin only).

### Request

```
DELETE /api/v1/projects/{project_id}/members/{member_id}
Authorization: Bearer <token>
```

### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| project_id | integer | Project ID |
| member_id | integer | Membership record ID |

### Status Codes

| Code | Description |
|------|-------------|
| 204 | Member removed |
| 400 | Cannot remove project owner |
| 403 | Not authorized to remove members |
| 404 | Project or member not found |
