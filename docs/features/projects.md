# Projects

Projects are the top-level organizational unit in FreeScrum. All sprints and tasks belong to a project.

## Features

- Create new projects with name, key, and description
- View all projects you're a member of
- Edit project name, key, and description
- Delete projects with confirmation
- Project key used as prefix for task IDs (e.g., "PROJ-1")
- Automatic membership assignment to project creator
- Add and remove team members

## Project Structure

```
Project
├── Members (team working on the project)
├── Sprints (time-boxed work periods)
│   └── Tasks (work items assigned to sprints)
└── Backlog Tasks (unassigned work items)
```

## How to Use

### Create a Project

1. Navigate to `/dashboard/projects`
2. Click "New Project"
3. Fill in the project details:
   - **Name**: Display name for the project (e.g., "Website Redesign")
   - **Key**: Short identifier (2-10 chars, e.g., "WR")
   - **Description**: Optional project description
4. Click "Create Project"
5. You'll be automatically added as the project owner

### View Projects

1. Navigate to `/dashboard/projects`
2. See all projects you're a member of
3. Click on a project card to view details

### Edit Project

1. Navigate to the project detail page
2. Click "Edit Project" button
3. Modify the project details:
   - **Name**: Change the display name
   - **Key**: Change the project key (affects task IDs)
   - **Description**: Update or add description
4. Click "Save Changes"

Note: Only project owners and admins can edit projects.

### Delete Project

1. Navigate to the project detail page
2. Click "Delete Project" button
3. Confirm the deletion in the dialog
4. The project and all associated sprints and tasks will be permanently deleted

Warning: This action cannot be undone. Only project owners can delete projects.

### Manage Team Members

1. Navigate to the project detail page
2. Click the "Users" icon button next to the members avatar stack
3. View all team members with their roles (owner, admin, member)
4. To remove a member, click the remove icon next to their name
5. Confirm the removal in the dialog

Note: You cannot remove the project owner. Only owners and admins can remove members.

The project key is used to create task identifiers:
- Example: Project with key "WEB" will have tasks like "WEB-1", "WEB-2"
- Key must be unique across all projects
- Key is displayed on project pages and in task IDs

## Project Data

| Field | Type | Description |
|-------|------|-------------|
| id | integer | Unique project identifier |
| name | string | Project display name |
| key | string | Unique identifier (2-10 chars) |
| description | string | Optional description |
| owner_id | integer | ID of project creator/owner |
| created_at | datetime | Creation timestamp |

## Roles

| Role | Permissions |
|------|-------------|
| owner | Full access, can add/remove members, delete project |
| admin | Can add/remove members, manage sprints and tasks |
| member | Can view and manage sprints and tasks |

Currently, all members are assigned the "member" role by default. The project creator is assigned the "owner" role.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/projects` | List user's projects |
| POST | `/api/v1/projects` | Create new project |
| GET | `/api/v1/projects/{id}` | Get project details |
| DELETE | `/api/v1/projects/{id}` | Delete project (owner only) |

See [Project API](api/projects.md) for detailed endpoint documentation.
