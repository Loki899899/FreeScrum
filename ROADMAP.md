# FreeScrum - Roadmap

## Currently Working

| Feature | Status | Notes |
|---------|--------|-------|
| User Registration | ✅ | Complete |
| User Login | ✅ | Complete |
| Session Persistence | ✅ | Fixed |
| Dark/Light Theme | ✅ | Auto-detects system |
| Projects List | ✅ | View & create |
| Project Detail | ✅ | View & create sprints |
| Sprints List | ✅ | View & create |
| Sprint Status | ✅ | planning/active/completed |
| Tasks (Backlog) | ✅ | Create, view |
| Tasks (Sprint Board) | ✅ | View by status columns |
| Task Status Update | ✅ | API endpoint exists |
| Drag & Drop | ✅ | Move tasks between columns |
| Edit Project | ✅ | Modal dialog |
| Delete Project | ✅ | Confirmation + cascade delete |
| Remove Project Member | ✅ | Confirmation dialog |

---

## Phase 1: Core Task Flow (MVP)

### 1.1 Task Detail Modal (High Priority)
- [ ] Click task to open detail modal
- [ ] View task details (title, description, type, priority, assignee, story points)
- [ ] Edit task properties inline
- [ ] Delete task option

### 1.2 Task Assignment (High Priority)
- [x] Backend: Add assignee_id to task responses
- [ ] Frontend: Select user dropdown in task detail
- [ ] Show assignee avatar in task cards

### 1.3 Sprint Dates (High Priority)
- [ ] Backend: Add start_date and end_date to Sprint model/schema
- [ ] Frontend: Date picker in sprint create/edit dialog
- [ ] Display dates in sprint header

### 1.4 Sprint Activation (High Priority)
- [ ] "Start Sprint" button when sprint is in planning
- [ ] Auto-set sprint status to "active"
- [ ] "Complete Sprint" button when active
- [ ] Auto-set sprint status to "completed"

### 1.5 Drag & Drop on Kanban (High Priority)
- [x] Install drag-and-drop library (@dnd-kit)
- [x] Implement drag between columns
- [x] Update task status on drop
- [ ] Reorder within columns

---

## Phase 2: Project Management

### 2.1 Edit Project
- [x] Edit project name, key, description
- [x] Modal dialog for editing

### 2.2 Delete Project
- [x] Delete confirmation dialog
- [x] Cascade delete sprints and tasks

### 2.3 Project Members
- [x] List project members
- [x] Add member by email/username
- [x] Remove member
- [ ] Role management (owner, admin, member)

---

## Phase 3: User Experience

### 3.1 Profile Page
- [ ] View user profile
- [ ] Edit full name
- [ ] Change password

### 3.2 Settings Page
- [ ] Theme toggle (light/dark/system)
- [ ] Notification preferences

### 3.3 Global Search
- [ ] Search bar in header
- [ ] Search across projects and tasks

---

## Phase 4: Advanced Features

### 4.1 Sprint Planning
- [ ] Move tasks from backlog to sprint
- [ ] Drag-and-drop between backlog and sprint board
- [ ] Bulk assign to sprint

### 4.2 Burndown Chart
- [ ] Calculate daily remaining work
- [ ] Render chart (Recharts or Chart.js)

### 4.3 Task Comments
- [ ] Comment model and API
- [ ] Comment thread UI
- [ ] Real-time updates (optional)

### 4.4 Task Attachments
- [ ] File upload to task
- [ ] Display attachments list
- [ ] Download attachments

---

## Future Enhancements

### AI Features (Later)
- [ ] AI task summarization
- [ ] Smart sprint planning suggestions
- [ ] Auto-assignment recommendations

### Integrations
- [ ] GitHub integration
- [ ] Slack notifications
- [ ] Webhooks

---

## Technical Debt

- [ ] Add database indexes for performance
- [ ] Implement proper error boundaries
- [ ] Add loading skeletons
- [ ] Keyboard shortcuts
- [ ] Mobile responsive design
- [ ] Accessibility audit (WCAG)
