"""
Git utilities for branch management, commits, and PR creation.
"""
import subprocess
import re
from pathlib import Path
from typing import Optional, Tuple, List, Dict

from config import config


class GitError(Exception):
    """Git operation error."""
    pass


def run_git(*args, cwd: Optional[Path] = None, check: bool = True) -> Tuple[int, str, str]:
    """
    Run a git command.
    
    Returns:
        Tuple of (return_code, stdout, stderr)
    """
    cmd = ["git"] + list(args)
    working_dir = cwd or config.PROJECT_ROOT
    
    try:
        result = subprocess.run(
            cmd,
            cwd=working_dir,
            capture_output=True,
            text=True,
            check=False,
        )
        
        if check and result.returncode != 0:
            raise GitError(f"Git command failed: {' '.join(cmd)}\n{result.stderr}")
        
        return result.returncode, result.stdout.strip(), result.stderr.strip()
    
    except FileNotFoundError:
        raise GitError("Git not found. Is Git installed?")


def get_current_branch() -> str:
    """Get current branch name."""
    _, stdout, _ = run_git("branch", "--show-current")
    return stdout


def get_main_branch() -> str:
    """Get the main branch name (main or master)."""
    _, stdout, _ = run_git("branch", "-a")
    
    if "main" in stdout:
        return "main"
    return "master"


def is_clean() -> bool:
    """Check if working directory is clean."""
    _, stdout, _ = run_git("status", "--porcelain")
    return len(stdout) == 0


def has_uncommitted_changes() -> bool:
    """Check if there are uncommitted changes."""
    _, stdout, _ = run_git("status", "--porcelain")
    return len(stdout) > 0


def get_stash_status() -> bool:
    """Check if there are stashed changes."""
    code, stdout, _ = run_git("stash", "list")
    return len(stdout) > 0


def create_branch(branch_name: str, base_branch: Optional[str] = None) -> bool:
    """
    Create a new branch.
    
    Args:
        branch_name: Name of the branch to create
        base_branch: Base branch to branch from (default: main/master)
    
    Returns:
        True if branch created, False if already exists
    """
    if base_branch is None:
        base_branch = get_main_branch()

    _, existing_branches, _ = run_git("branch", "--list")
    if branch_name in existing_branches.split():
        print(f"Branch '{branch_name}' already exists, checking out...")
        checkout_branch(branch_name)
        return False

    # Check if remote tracking exists
    code, _, stderr = run_git("rev-parse", f"--verify", f"origin/{base_branch}", check=False)
    
    if code == 0 and not stderr:
        # Remote tracking exists, use it
        run_git("checkout", "-b", branch_name, f"origin/{base_branch}")
        print(f"Created and checked out branch: {branch_name} (from origin/{base_branch})")
    else:
        # No remote, create from current HEAD
        run_git("checkout", "-b", branch_name)
        print(f"Created and checked out branch: {branch_name} (from HEAD)")
    
    return True


def checkout_branch(branch_name: str) -> None:
    """Checkout an existing branch."""
    run_git("checkout", branch_name)


def checkout_main() -> None:
    """Checkout main branch."""
    run_git("checkout", get_main_branch())


def commit(message: str, all: bool = True) -> Optional[str]:
    """
    Create a commit.
    
    Args:
        message: Commit message
        all: Stage all changes before committing
    
    Returns:
        Commit hash if successful, None otherwise
    """
    if all:
        run_git("add", "-A")
    
    code, _, stderr = run_git("commit", "-m", message, check=False)
    
    if code != 0:
        if "nothing to commit" in stderr.lower():
            print("Nothing to commit")
            return None
        raise GitError(f"Commit failed: {stderr}")
    
    _, stdout, _ = run_git("rev-parse", "HEAD")
    print(f"Committed: {message[:50]}...")
    return stdout


def push_branch(branch_name: Optional[str] = None, force: bool = False) -> bool:
    """
    Push branch to remote.
    
    Args:
        branch_name: Branch to push (default: current)
        force: Force push
    
    Returns:
        True if successful
    """
    if branch_name is None:
        branch_name = get_current_branch()

    cmd = ["push", "-u", "origin", branch_name]
    if force:
        cmd.insert(2, "--force")
    
    code, stdout, stderr = run_git(*cmd, check=False)
    
    if code != 0:
        if "rejected" in stderr.lower():
            print(f"Push rejected. Force push may be needed.")
            return False
        raise GitError(f"Push failed: {stderr}")
    
    print(f"Pushed branch: {branch_name}")
    return True


def get_remote_url() -> Optional[str]:
    """Get the remote URL."""
    _, stdout, _ = run_git("remote", "get-url", "origin")
    return stdout if stdout else None


def create_pr(
    title: str,
    body: str,
    branch: Optional[str] = None,
    base: Optional[str] = None
) -> Optional[str]:
    """
    Create a pull request using gh CLI.
    
    Args:
        title: PR title
        body: PR description
        branch: Branch name (default: current)
        base: Base branch (default: main/master)
    
    Returns:
        PR URL if successful, None otherwise
    """
    if branch is None:
        branch = get_current_branch()
    
    if base is None:
        base = get_main_branch()

    cmd = [
        "gh", "pr", "create",
        "--title", title,
        "--body", body,
        "--base", base,
    ]

    try:
        result = subprocess.run(
            cmd,
            cwd=config.PROJECT_ROOT,
            capture_output=True,
            text=True,
            check=True,
        )
        
        pr_url = result.stdout.strip()
        print(f"Created PR: {pr_url}")
        return pr_url
    
    except FileNotFoundError:
        print("GitHub CLI (gh) not found. PR not created.")
        return None
    except subprocess.CalledProcessError as e:
        print(f"PR creation failed: {e.stderr}")
        return None


def abort_rebase() -> None:
    """Abort an in-progress rebase."""
    run_git("rebase", "--abort")


def reset_hard(commit: str = "HEAD") -> None:
    """Hard reset to a commit."""
    run_git("reset", "--hard", commit)


def get_commit_message() -> str:
    """Get the most recent commit message."""
    _, stdout, _ = run_git("log", "-1", "--format=%s")
    return stdout


def is_on_branch(branch_name: str) -> bool:
    """Check if currently on specified branch."""
    return get_current_branch() == branch_name


def get_changed_files() -> list:
    """Get list of changed files in working directory."""
    _, stdout, _ = run_git("diff", "--name-only")
    if not stdout:
        _, stdout, _ = run_git("diff", "--cached", "--name-only")
    
    return stdout.split("\n") if stdout else []


def get_branch_exists(branch_name: str) -> bool:
    """Check if a branch exists locally or remotely."""
    code_local, _, _ = run_git("rev-parse", "--verify", branch_name, check=False)
    if code_local == 0:
        return True
    
    code_remote, _, _ = run_git("rev-parse", "--verify", f"origin/{branch_name}", check=False)
    return code_remote == 0


def delete_branch(branch_name: str, force: bool = False) -> None:
    """Delete a local branch."""
    cmd = ["branch", "-D" if force else "-d", branch_name]
    run_git(*cmd)


def merge_to_main(message: Optional[str] = None) -> bool:
    """Merge current branch to main/master."""
    main = get_main_branch()
    
    checkout_main()
    run_git("merge", "--no-ff", "-m", message or get_commit_message(), get_current_branch())
    
    push_branch(main)
    return True


def get_git_commits(limit: int = 500) -> List[Dict[str, str]]:
    """
    Get commit history with messages and hashes.
    
    Returns:
        List of dicts with 'hash', 'message', 'author', 'date'
    """
    _, stdout, _ = run_git(
        "log", "--format=%H|%s|%an|%ad",
        f"--max-count={limit}",
        "--date=iso"
    )
    
    commits = []
    if not stdout:
        return commits
    
    for line in stdout.split("\n"):
        if "|" in line:
            parts = line.split("|", 3)  # Split only 3 times, message may contain |
            if len(parts) >= 2:
                commit = {
                    "hash": parts[0].strip(),
                    "message": parts[1].strip(),
                    "author": parts[2].strip() if len(parts) > 2 else "",
                    "date": parts[3].strip() if len(parts) > 3 else ""
                }
                commits.append(commit)
    
    return commits


def get_merged_branch_names() -> List[str]:
    """
    Get list of branch names that have been merged into current branch.
    
    Returns:
        List of branch names
    """
    _, stdout, _ = run_git(
        "branch", "--merged", get_main_branch(),
        "--format=%(refname:short)"
    )
    
    if not stdout:
        return []
    
    return [b.strip() for b in stdout.split("\n") if b.strip()]


def merge_branch_to_main(branch_name: str, delete_after: bool = True) -> bool:
    """
    Merge a feature branch into main/master.
    
    Args:
        branch_name: Branch to merge
        delete_after: Whether to delete the branch after merging
    
    Returns:
        True if successful, False if there are conflicts
    """
    main = get_main_branch()
    
    # Checkout main
    checkout_main()
    
    # Try to merge
    code, stdout, stderr = run_git(
        "merge", "--no-ff", "-m", f"Merge branch '{branch_name}' into {main}",
        branch_name,
        check=False
    )
    
    if code != 0:
        if "conflict" in stderr.lower() or "CONFLICT" in stdout.upper():
            print(f"Merge conflict in {branch_name} - aborting merge")
            abort_rebase()
            return False
        raise GitError(f"Merge failed: {stderr}")
    
    print(f"Successfully merged {branch_name} into {main}")
    
    # Delete the feature branch if requested
    if delete_after:
        delete_local_branch(branch_name)
    
    return True


def delete_local_branch(branch_name: str, force: bool = False) -> bool:
    """
    Delete a local branch.
    
    Args:
        branch_name: Branch to delete
        force: Use -D instead of -d
    
    Returns:
        True if successful
    """
    current = get_current_branch()
    if current == branch_name:
        checkout_main()
    
    cmd = ["branch", "-D" if force else "-d", branch_name]
    run_git(*cmd)
    print(f"Deleted local branch: {branch_name}")
    return True


def get_unmerged_commits(branch_name: str) -> List[str]:
    """
    Get commits on a branch that aren't in main.
    
    Args:
        branch_name: Branch to check
    
    Returns:
        List of commit hashes
    """
    main = get_main_branch()
    _, stdout, _ = run_git(
        "log", f"{main}..{branch_name}", "--format=%H", check=False
    )
    
    if not stdout:
        return []
    
    return [h.strip() for h in stdout.split("\n") if h.strip()]
