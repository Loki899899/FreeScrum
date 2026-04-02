# Members

Members are users who have access to a project. Only project members can view and interact with the project's sprints and tasks.

## Features

- Add members to projects by username
- View all members of a project
- Member avatars displayed in project header
- Assign tasks to any project member

## How to Use

### Add a Member

1. Navigate to a project's detail page (`/dashboard/projects/{id}`)
2. Click "Add Member" button in the header
3. Enter the username of the user you want to add
4. Click "Add Member"
5. The user will appear in the members list

**Note:** Only project owners and admins can add members.

### View Members

Members are displayed in the project header as avatar circles:
- Shows up to 5 member avatars
- If more than 5 members, shows count (e.g., "+3")
- Clicking the avatars opens the member management

## Member Data

| Field | Type | Description |
|-------|------|-------------|
| id | integer | Unique membership identifier |
| project_id | integer | Associated project ID |
| user_id | integer | Associated user ID |
| role | string | Member role (owner, admin, member) |
| user | object | User details (email, username, full_name) |

### User Object (within Member)

| Field | Type | Description |
|-------|------|-------------|
| id | integer | User identifier |
| email | string | User's email |
| username | string | Login username |
| full_name | string | Display name |

## Roles and Permissions

| Role | Add Members | Remove Members | Create Sprints | Manage Tasks |
|------|------------|---------------|---------------|--------------|
| owner | Yes | Yes | Yes | Yes |
| admin | Yes | No | Yes | Yes |
| member | No | No | Yes | Yes |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/projects/{id}/members` | List project members |
| POST | `/api/v1/projects/{id}/members` | Add member by username |

### Adding a Member

```bash
curl -X POST http://localhost:8000/api/v1/projects/1/members \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"username": "johndoe"}'
```

### Response

```json
{
  "id": 5,
  "project_id": 1,
  "user_id": 10,
  "role": "member",
  "user": {
    "id": 10,
    "email": "john@example.com",
    "username": "johndoe",
    "full_name": "John Doe"
  }
}
```
