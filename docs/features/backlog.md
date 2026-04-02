# Backlog

The backlog is where all tasks that aren't assigned to a sprint live. It's the central place for managing and prioritizing work.

## Features

- View all unassigned tasks across all projects
- View project-specific backlog
- Create new backlog tasks
- Click tasks to view/edit details

## Backlog vs Sprint

| Aspect | Backlog | Sprint |
|--------|---------|--------|
| Tasks | Unassigned | Assigned to sprint |
| Status | Always "todo" | Track progress |
| Planning | Not time-boxed | Time-boxed iteration |
| Visibility | Strategic planning | Short-term execution |

## How to Use

### Global Backlog

1. Navigate to `/dashboard/backlog`
2. See all projects you're a member of
3. Click "View Backlog" on any project card
4. See all tasks not assigned to any sprint

### Project Backlog

1. Navigate to `/dashboard/projects/{id}/backlog`
2. See all tasks not assigned to a sprint
3. Create new tasks with "Add Task"
4. Click any task row to view/edit details

### Moving Tasks to Sprint

Currently, tasks must be moved to sprints manually:
1. Open the task detail modal
2. Edit the task
3. Future: Drag from backlog to sprint board

## Backlog Best Practices

1. **Prioritize**: Use priority levels to order work
2. **Break Down**: Large tasks should be split into smaller ones
3. **Estimate**: Add story points for effort tracking
4. **Review**: Regularly review and refine backlog

## API Endpoints

Tasks in the backlog are simply tasks where `sprint_id` is null:

```bash
# Get all backlog tasks (sprint_id = null)
curl http://localhost:8000/api/v1/projects/1/tasks \
  -H "Authorization: Bearer <token>"
```

## Backlog Table Columns

| Column | Description |
|--------|-------------|
| Type | Task type icon and label |
| Title | Task title and ID (e.g., WEB-1) |
| Priority | Priority badge with color |
| Points | Story points (if assigned) |
| Sprint | "Backlog" label or sprint assignment |
