"""
Prompt builder for generating opencode prompts.
"""
from typing import Optional, Dict, Any
from pathlib import Path

from config import config


class PromptBuilder:
    """Builds prompts for the opencode AI agent."""

    def __init__(self):
        self.project_root = config.PROJECT_ROOT

    def build_task_prompt(
        self,
        task_id: str,
        task_description: Optional[str] = None,
        additional_context: Optional[Dict[str, Any]] = None
    ) -> str:
        """
        Build a prompt for implementing a specific task.
        
        Args:
            task_id: Task identifier from ROADMAP
            task_description: Optional description override
            additional_context: Extra context to include
        
        Returns:
            Complete prompt string
        """
        description = task_description or self._get_task_description(task_id)
        
        prompt = f"""You are an autonomous developer working on FreeScrum.

WORKING DIRECTORY: {self.project_root}

## Current Task
Task ID: {task_id}
Task: {description}

## Project Context
- **Type**: Full-stack scrum/task management tool (open source)
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui (base-ui v1)
- **Backend**: FastAPI, SQLAlchemy, SQLite (dev), PostgreSQL (prod)
- **Testing**: Vitest (frontend), pytest (backend)
- **Documentation**: docs/features/, docs/api/, ROADMAP.md

## Tech Stack Details

### Frontend Dependencies
- @tanstack/react-query (data fetching)
- Zustand (state management)
- react-hook-form (forms)
- @dnd-kit/core, @dnd-kit/sortable (drag and drop)

### shadcn/ui v4 (base-ui) - IMPORTANT
This project uses shadcn/ui v4 which is based on @base-ui-components:
- **NO `asChild` prop** - Use `render` prop instead
- **NO `forceMount` prop** - Remove from Dialog/DropdownMenu components
- **NO `delayDuration` on Tooltip** - Remove from Tooltip component
- **DialogTrigger** - Use render prop to avoid nested buttons
- **DropdownMenuItem** - No asChild, use controlled state + conditional rendering

### Backend Structure
- app/api/v1/endpoints/ - API routes
- app/models/ - SQLAlchemy models
- app/schemas/ - Pydantic schemas
- app/core/ - Config and security

## Critical Rules

1. **Always run build before committing**
   ```bash
   cd frontend && npm run build
   ```

2. **Always run tests**
   ```bash
   cd frontend && npm run test:run
   ```

3. **Use conventional commits**
   - feat: - New features
   - fix: - Bug fixes
   - test: - Tests
   - docs: - Documentation
   - chore: - Maintenance

4. **Update documentation after every feature**
   - docs/features/{{feature}}.md
   - docs/api/{{endpoint}}.md
   - ROADMAP.md (mark feature complete with ✅)

5. **Frontend components location**: src/components/
6. **Frontend tests location**: src/components/*.test.tsx
7. **Backend tests location**: backend/tests/

## Workflow

1. **Read relevant code** - Understand existing patterns
2. **Implement the feature** - Full implementation, not partial
3. **Add tests** - Frontend AND backend tests
4. **Update docs** - Feature docs and API docs
5. **Update ROADMAP.md** - Mark task as complete
6. **Run verification**
   - npm run build (frontend)
   - npm run test:run (frontend)
   - pytest or python -m pytest tests/ (backend)
7. **Commit** - Conventional format with clear message

## Commit Message Format
```
feat: implement task detail modal

Changes:
- Add TaskDetailModal component
- Add useTaskDetail hook
- Update task API with GET endpoint
- Add tests for modal interactions
- Update documentation
```

## Error Handling

If you encounter issues:
1. Fix them before proceeding
2. Log what was fixed
3. Continue with implementation

When done:
1. Ensure all changes are committed
2. Push to current branch
3. Report what was completed

---

Start by reading the ROADMAP.md to understand the task, then read relevant existing code to understand patterns, then implement the feature.
"""
        
        if additional_context:
            prompt += f"\n\n## Additional Context\n"
            for key, value in additional_context.items():
                prompt += f"- **{key}**: {value}\n"

        return prompt

    def _get_task_description(self, task_id: str) -> str:
        """Get task description from ROADMAP.md."""
        if not config.ROADMAP_PATH.exists():
            return task_id.replace("-", " ").title()

        with open(config.ROADMAP_PATH) as f:
            content = f.read()

        task_text = task_id.replace("-", " ").title()
        
        lines = content.split("\n")
        for i, line in enumerate(lines):
            if f"- [ ] {task_text}" in line or task_id in line.lower():
                if i > 0:
                    prev_line = lines[i - 1]
                    if prev_line.startswith("### "):
                        section = prev_line.lstrip("# ")
                        return f"{section}: {line.replace('- [ ] ', '').strip()}"
                return line.replace("- [ ] ", "").strip()

        return task_id.replace("-", " ").title()

    def build_continue_prompt(self, task_id: str, previous_work: str) -> str:
        """
        Build a prompt for continuing work on a task.
        
        Args:
            task_id: Task identifier
            previous_work: Summary of what was done previously
        
        Returns:
            Continuation prompt
        """
        return f"""Continue working on task: {task_id}

Previous work completed:
{previous_work}

Check the current state:
1. Read git status to see uncommitted changes
2. Check what tests exist
3. Identify what's still needed
4. Complete the remaining work
5. Commit and push

Remember:
- Run npm run build before committing
- Run npm run test:run to verify
- Use conventional commits
"""

    def build_review_prompt(self) -> str:
        """Build a prompt for reviewing completed work."""
        return """Review the recent changes in this project.

Check:
1. Are all changes committed?
2. Do tests pass?
3. Does the build succeed?
4. Is documentation updated?

Report the status and any issues found.
"""

    def build_bugfix_prompt(self, bug_description: str) -> str:
        """Build a prompt for fixing a bug."""
        return f"""Fix the following bug in FreeScrum:

Bug: {bug_description}

Workflow:
1. Reproduce the bug
2. Identify the root cause
3. Implement a fix
4. Add a test to prevent regression
5. Run tests to verify fix
6. Commit with: fix: [description]
"""

    def build_status_prompt(self) -> str:
        """Build a prompt for checking project status."""
        return """Check the current status of FreeScrum:

1. Read ROADMAP.md - what tasks are complete/in-progress/pending?
2. Check git status - any uncommitted changes?
3. Run tests - do they all pass?
4. Run build - does it succeed?
5. Check docs/README.md - is it up to date?

Provide a summary of the project status.
"""
