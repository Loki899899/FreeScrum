# Kanban Board

The Kanban board provides a visual overview of tasks organized by status. It helps teams track work progress and identify bottlenecks.

## Columns

| Column | Status | Description |
|--------|--------|-------------|
| To Do | `todo` | Tasks ready to be started |
| In Progress | `in_progress` | Tasks currently being worked on |
| Review | `review` | Tasks awaiting review or approval |
| Done | `done` | Completed tasks |

## Features

- Visual task cards organized by status
- Task count per column
- **Drag and drop** tasks between columns
- Click task to view/edit details
- Quick status change via task modal

## How to Use

### Viewing the Board

1. Navigate to `/dashboard/projects/{id}/sprints/{sprint_id}`
2. See all tasks organized in four columns
3. Each column shows:
   - Column title
   - Task count badge
   - Task cards

### Task Cards

Each card displays:
- Task type icon
- Task title
- Task ID (e.g., WEB-1)
- Priority badge
- Story points (if assigned)

### Changing Task Status

**Option 1: Drag and Drop**
1. Grab a task card by clicking and holding
2. Drag it to a new column
3. Release to drop
4. Task status updates automatically

**Option 2: Task Modal**
1. Click on any task card
2. Task detail modal opens
3. Change the "Status" dropdown
4. Click "Save"
5. Task moves to new column on the board

### Quick Status Flow

```
To Do → In Progress → Review → Done
  ↓          ↓           ↓        ↓
(Start)   (Work)     (Review)  (Complete)
```

## Future Enhancements

- [x] Drag and drop between columns
- [ ] Reorder tasks within columns
- [ ] Quick status buttons on cards
- [ ] WIP limits per column

## Board Statistics

The board header shows sprint information:
- Sprint name
- Sprint goal
- Task counts per column

## Best Practices

1. **Limit WIP**: Don't have too many tasks "In Progress"
2. **Keep Flow**: Move tasks through columns consistently
3. **Update Status**: Change status when work starts/ends
4. **Review Often**: Hold daily standups to review board state
