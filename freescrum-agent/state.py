"""
State management for task queue and progress tracking.
"""
import json
import re
from pathlib import Path
from dataclasses import dataclass, asdict, field
from datetime import datetime
from typing import Optional, List
from filelock import FileLock

from config import config


@dataclass
class TaskProgress:
    """Tracks progress of a single task."""
    task_id: str
    branch: str
    started_at: str
    completed_at: Optional[str] = None
    pr_url: Optional[str] = None
    status: str = "in_progress"
    retry_count: int = 0
    error_message: Optional[str] = None


@dataclass
class AgentState:
    """Complete agent state."""
    queue: List[str] = field(default_factory=list)
    in_progress: Optional[TaskProgress] = None
    completed: List[str] = field(default_factory=list)
    failed: List[str] = field(default_factory=list)
    last_updated: str = field(default_factory=lambda: datetime.utcnow().isoformat())

    def to_dict(self) -> dict:
        data = asdict(self)
        return data

    @classmethod
    def from_dict(cls, data: dict) -> "AgentState":
        if data.get("in_progress"):
            data["in_progress"] = TaskProgress(**data["in_progress"])
        return cls(**data)


class StateManager:
    """Manages agent state persistence."""

    def __init__(self, state_file: Optional[Path] = None):
        self.state_file = state_file or config.STATE_FILE
        self.lock_file = Path(str(self.state_file).replace(".json", ".lock"))
        self.lock = FileLock(str(self.lock_file), timeout=10)

    def _read_state(self) -> AgentState:
        """Read state from file."""
        if self.state_file.exists():
            try:
                with open(self.state_file) as f:
                    data = json.load(f)
                    return AgentState.from_dict(data)
            except (json.JSONDecodeError, KeyError, TypeError):
                pass
        
        return AgentState()

    def _write_state(self, state: AgentState) -> None:
        """Write state to file."""
        state.last_updated = datetime.utcnow().isoformat()
        with open(self.state_file, "w") as f:
            json.dump(state.to_dict(), f, indent=2)

    def get_next_task(self) -> Optional[str]:
        """Get the next task from the queue."""
        with self.lock:
            state = self._read_state()
            if state.queue:
                return state.queue[0]
            return None

    def start_task(self, task_id: str) -> TaskProgress:
        """Mark a task as in progress."""
        with self.lock:
            state = self._read_state()
            
            if task_id in state.queue:
                state.queue.remove(task_id)
            
            branch = f"{config.BRANCH_PREFIX}{task_id}"
            progress = TaskProgress(
                task_id=task_id,
                branch=branch,
                started_at=datetime.utcnow().isoformat(),
            )
            state.in_progress = progress
            self._write_state(state)
            
            return progress

    def complete_task(self, task_id: str, pr_url: Optional[str] = None) -> None:
        """Mark a task as completed."""
        with self.lock:
            state = self._read_state()
            
            if state.in_progress and state.in_progress.task_id == task_id:
                state.in_progress.completed_at = datetime.utcnow().isoformat()
                state.in_progress.pr_url = pr_url
                state.in_progress.status = "completed"
                state.completed.append(task_id)
                state.in_progress = None
            
            self._write_state(state)

    def fail_task(self, task_id: str, error: str) -> None:
        """Mark a task as failed."""
        with self.lock:
            state = self._read_state()
            
            if state.in_progress and state.in_progress.task_id == task_id:
                state.in_progress.retry_count += 1
                state.in_progress.error_message = error
                
                if state.in_progress.retry_count >= config.MAX_RETRIES:
                    state.in_progress.status = "failed"
                    state.failed.append(task_id)
                    state.in_progress = None
                    print(f"Task '{task_id}' failed permanently after {config.MAX_RETRIES} retries")
                else:
                    print(f"Task '{task_id}' failed (retry {state.in_progress.retry_count}/{config.MAX_RETRIES})")
            
            self._write_state(state)

    def retry_task(self, task_id: str) -> bool:
        """Put a failed task back in the queue."""
        with self.lock:
            state = self._read_state()
            
            if task_id in state.failed:
                state.failed.remove(task_id)
                state.queue.append(task_id)
                self._write_state(state)
                return True
            
            return False

    def get_task_progress(self) -> Optional[TaskProgress]:
        """Get current task progress."""
        with self.lock:
            state = self._read_state()
            return state.in_progress

    def get_full_state(self) -> AgentState:
        """Get complete state."""
        with self.lock:
            return self._read_state()

    def reset(self) -> None:
        """Reset state to empty."""
        with self.lock:
            self._write_state(AgentState())

    def initialize_from_roadmap(self, use_git_history: bool = True) -> int:
        """
        Parse ROADMAP.md and populate the queue.
        
        Uses git history as a fallback to identify already completed tasks.
        Only uses git matches with high confidence (>60% keyword overlap).
        """
        with self.lock:
            state = self._read_state()
            
            if state.queue or state.in_progress:
                return len(state.queue)
            
            all_completed = set()
            
            roadmap_completed = self._get_completed_from_roadmap()
            all_completed.update(roadmap_completed)
            
            state_completed = set(state.completed)
            all_completed.update(state_completed)
            
            if use_git_history:
                git_completed = self._get_completed_from_git(high_confidence_only=True)
                all_completed.update(git_completed)
            
            tasks = self._parse_roadmap()
            tasks = [t for t in tasks if t not in all_completed]
            
            state.queue = tasks
            self._write_state(state)
            
            return len(tasks)

    def _get_completed_from_git(self, high_confidence_only: bool = False) -> set:
        """
        Get set of completed task IDs from git history using fuzzy matching.
        
        Args:
            high_confidence_only: If True, require >60% keyword overlap.
                                If False, require >40% overlap.
        """
        try:
            from gitutils import get_git_commits
            
            commits = get_git_commits(limit=500)
            
            all_roadmap_tasks = set()
            if config.ROADMAP_PATH.exists():
                with open(config.ROADMAP_PATH) as f:
                    content = f.read()
                for match in re.finditer(r'- \[ \] (.+)', content):
                    task_text = match.group(1).strip()
                    all_roadmap_tasks.add(self._to_task_id(task_text))
                for match in re.finditer(r'- \[x\] (.+)', content):
                    task_text = match.group(1).strip()
                    all_roadmap_tasks.add(self._to_task_id(task_text))
            
            completed = set()
            threshold = 0.6 if high_confidence_only else 0.4
            
            for commit in commits:
                msg = commit["message"].lower()
                
                if not msg.startswith(("feat:", "update:")):
                    continue
                
                git_task_id = self.extract_task_id(commit["message"])
                if not git_task_id:
                    continue
                
                if git_task_id in all_roadmap_tasks:
                    completed.add(git_task_id)
                    continue
                
                matched = self._fuzzy_match_task(git_task_id, all_roadmap_tasks, threshold)
                if matched:
                    completed.add(matched)
            
            return completed
        except Exception as e:
            print(f"Warning: Could not read git history: {e}")
            return set()

    def _fuzzy_match_task(self, git_task_id: str, roadmap_tasks: set, threshold: float = 0.4) -> Optional[str]:
        """
        Try to match a git task ID to a ROADMAP task ID using fuzzy matching.
        
        Args:
            git_task_id: Task ID extracted from git commit
            roadmap_tasks: Set of all ROADMAP task IDs
            threshold: Minimum keyword overlap ratio (0.0-1.0)
        
        Returns:
            Matched ROADMAP task ID or None
        """
        git_parts = set(git_task_id.replace("-", " ").split())
        git_keywords = {w for w in git_parts if len(w) > 3}
        
        if len(git_keywords) < 2:
            return None
        
        best_match = None
        best_score = 0
        
        for task in roadmap_tasks:
            task_parts = set(task.replace("-", " ").split())
            
            overlap = git_keywords & task_parts
            if overlap:
                score = len(overlap) / max(len(git_keywords), 1)
                if score > best_score and score >= threshold:
                    best_score = score
                    best_match = task
        
        return best_match

    def _get_completed_from_roadmap(self) -> set:
        """Get set of completed task IDs from ROADMAP.md."""
        if not config.ROADMAP_PATH.exists():
            return set()

        with open(config.ROADMAP_PATH) as f:
            content = f.read()

        completed = set()
        for match in re.finditer(r'- \[x\] (.+)', content):
            task_text = match.group(1).strip()
            completed.add(self._to_task_id(task_text))

        return completed

    def _parse_roadmap(self) -> List[str]:
        """Parse ROADMAP.md for unchecked tasks."""
        if not config.ROADMAP_PATH.exists():
            return []

        with open(config.ROADMAP_PATH) as f:
            content = f.read()

        task_pattern = r'- \[ \] (.+)'
        tasks = []
        
        for match in re.finditer(task_pattern, content):
            task_text = match.group(1).strip()
            task_id = self._to_task_id(task_text)
            tasks.append(task_id)

        return tasks

    def _to_task_id(self, text: str) -> str:
        """Convert task text to a URL-safe ID."""
        text = text.lower()
        text = re.sub(r'[^a-z0-9\s-]', '', text)
        text = re.sub(r'\s+', '-', text)
        text = re.sub(r'-+', '-', text)
        return text.strip('-')

    def extract_task_id(self, commit_message: str) -> Optional[str]:
        """
        Extract task ID from commit message.
        
        Formats:
        - feat: task-name-here
        - fix: another-task
        - feat: implement task detail modal
        
        Returns:
            Task ID like 'task-name-here' or None
        """
        prefixes = ["feat:", "fix:", "test:", "docs:", "chore:", "refc:"]
        
        for prefix in prefixes:
            if commit_message.lower().startswith(prefix):
                task_part = commit_message[len(prefix):].strip()
                return self._to_task_id(task_part)
        
        return None

    def get_status_summary(self) -> dict:
        """Get a summary of current state."""
        state = self.get_full_state()
        
        return {
            "queue_length": len(state.queue),
            "in_progress": state.in_progress.task_id if state.in_progress else None,
            "completed_count": len(state.completed),
            "failed_count": len(state.failed),
            "next_task": state.queue[0] if state.queue else None,
        }
