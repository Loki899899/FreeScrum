#!/usr/bin/env python3
"""
FreeScrum Autonomous Agent

An autonomous developer that continuously improves the FreeScrum project
by implementing features, fixing bugs, adding tests, and updating docs.

Usage:
    python agent.py                    # Run one task from queue
    python agent.py --continuous      # Run continuously
    python agent.py --task <task-id>  # Run specific task
    python agent.py --status          # Show current status
    python agent.py --init            # Initialize queue from ROADMAP
"""
import argparse
import logging
import os
import subprocess
import sys
import time
import signal
from pathlib import Path
from datetime import datetime
from typing import Optional

from config import config
from state import StateManager
from ratelimit import RateLimiter
from gitutils import (
    GitError,
    get_current_branch,
    create_branch,
    checkout_main,
    commit,
    push_branch,
    create_pr,
    has_uncommitted_changes,
    get_commit_message,
)
from prompt_builder import PromptBuilder


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler(config.LOG_FILE),
        logging.StreamHandler(sys.stdout),
    ],
)
logger = logging.getLogger(__name__)


class Agent:
    """FreeScrum Autonomous Agent."""

    def __init__(self):
        self.state = StateManager()
        self.ratelimiter = RateLimiter()
        self.prompt_builder = PromptBuilder()
        self.shutdown_requested = False
        self.project_root = config.PROJECT_ROOT

    def setup_signal_handlers(self):
        """Setup graceful shutdown handlers."""
        def signal_handler(signum, frame):
            print("\nShutdown requested. Finishing current task...")
            self.shutdown_requested = True

        signal.signal(signal.SIGINT, signal_handler)
        signal.signal(signal.SIGTERM, signal_handler)

    def is_locked(self) -> bool:
        """Check if another instance is running."""
        if config.LOCK_FILE.exists():
            with open(config.LOCK_FILE) as f:
                pid = int(f.read().strip())
            
            try:
                os.kill(pid, 0)
                return True
            except OSError:
                config.LOCK_FILE.unlink()
        
        return False

    def acquire_lock(self) -> bool:
        """Acquire lock file."""
        if self.is_locked():
            print("Another instance is running. Exiting.")
            return False

        with open(config.LOCK_FILE, "w") as f:
            f.write(str(os.getpid()))
        return True

    def release_lock(self):
        """Release lock file."""
        if config.LOCK_FILE.exists():
            config.LOCK_FILE.unlink()

    def run_opencode(self, prompt: str, timeout: int = 300) -> bool:
        """
        Run opencode with the given prompt.
        
        Args:
            prompt: The prompt to send to opencode
            timeout: Timeout in seconds
        
        Returns:
            True if successful, False otherwise
        """
        print(f"\n{'='*60}")
        print("Starting opencode session...")
        print(f"{'='*60}\n")

        try:
            cmd = [
                "opencode",
                "run",
                "--model", config.MODEL,
                "--",
                prompt
            ]

            result = subprocess.run(
                cmd,
                cwd=self.project_root,
                timeout=timeout,
                env={**os.environ, "OPENCODE_PROJECT": str(self.project_root)},
            )

            return result.returncode == 0

        except subprocess.TimeoutExpired:
            logger.error(f"opencode timed out after {timeout} seconds")
            return False
        except Exception as e:
            logger.error(f"Error running opencode: {e}")
            return False

    def verify_build(self) -> bool:
        """Verify frontend builds successfully."""
        print("\nVerifying build...")
        
        try:
            result = subprocess.run(
                ["npm", "run", "build"],
                cwd=config.FRONTEND_PATH,
                capture_output=True,
                text=True,
                timeout=120,
            )
            
            if result.returncode == 0:
                print("✓ Build successful")
                return True
            else:
                print("✗ Build failed")
                print(result.stderr[-500:] if result.stderr else "")
                return False

        except subprocess.TimeoutExpired:
            logger.error("Build timed out")
            return False
        except Exception as e:
            logger.error(f"Build verification error: {e}")
            return False

    def verify_tests(self) -> bool:
        """Verify frontend tests pass."""
        print("\nVerifying tests...")
        
        try:
            result = subprocess.run(
                ["npm", "run", "test:run"],
                cwd=config.FRONTEND_PATH,
                capture_output=True,
                text=True,
                timeout=120,
            )
            
            if result.returncode == 0:
                print("✓ Tests passed")
                return True
            else:
                print("✗ Tests failed")
                print(result.stderr[-500:] if result.stderr else "")
                return False

        except subprocess.TimeoutExpired:
            logger.error("Tests timed out")
            return False
        except Exception as e:
            logger.error(f"Test verification error: {e}")
            return False

    def execute_task(self, task_id: str) -> bool:
        """
        Execute a single task.
        
        Args:
            task_id: Task to execute
        
        Returns:
            True if successful, False otherwise
        """
        print(f"\n{'='*60}")
        print(f"EXECUTING TASK: {task_id}")
        print(f"{'='*60}")

        progress = self.state.start_task(task_id)
        branch_name = progress.branch

        try:
            checkout_main()
            
            if gitutils.get_branch_exists(branch_name):
                print(f"Branch {branch_name} exists, using it")
                gitutils.checkout_branch(branch_name)
            else:
                create_branch(branch_name)

            prompt = self.prompt_builder.build_task_prompt(task_id)

            success = self.run_opencode(prompt, timeout=config.OPENCODE_TIMEOUT)

            if not success:
                logger.warning("opencode session did not complete successfully")
                return False

            if has_uncommitted_changes():
                msg = get_commit_message()
                if msg:
                    commit(msg)
                    push_branch(branch_name)

            if not self.verify_build():
                logger.error("Build verification failed")
                return False

            if not self.verify_tests():
                logger.error("Test verification failed")
                return False

            pr_url = None
            if config.AUTO_CREATE_PR:
                pr_url = create_pr(
                    title=f"feat: {task_id.replace('-', ' ').title()}",
                    body=f"Implementation of: {task_id}\n\nCreated by FreeScrum Agent.",
                    branch=branch_name,
                )

            self.state.complete_task(task_id, pr_url)
            
            print(f"\n{'='*60}")
            print(f"✓ TASK COMPLETE: {task_id}")
            if pr_url:
                print(f"  PR: {pr_url}")
            print(f"{'='*60}\n")

            return True

        except GitError as e:
            logger.error(f"Git error: {e}")
            self.state.fail_task(task_id, str(e))
            return False
        except Exception as e:
            logger.error(f"Task execution error: {e}")
            self.state.fail_task(task_id, str(e))
            return False

    def run_single(self) -> bool:
        """Run a single task from the queue."""
        if not self.acquire_lock():
            return False

        try:
            task = self.state.get_next_task()
            
            if not task:
                print("No tasks in queue. Run --init to load from ROADMAP.")
                return False

            return self.execute_task(task)

        finally:
            self.release_lock()

    def run_continuous(self) -> None:
        """Run tasks continuously."""
        print("Starting continuous mode...")
        print("Press Ctrl+C to stop\n")

        self.setup_signal_handlers()

        if not self.acquire_lock():
            return

        try:
            while not self.shutdown_requested:
                if self.ratelimiter.near_limit():
                    wait_time = self.ratelimiter.time_until_reset()
                    print(f"\nRate limit approaching. Waiting {wait_time:.0f} seconds...")
                    time.sleep(min(wait_time, 300))

                task = self.state.get_next_task()
                
                if not task:
                    print("\nNo more tasks in queue. Exiting.")
                    break

                self.ratelimiter.acquire(blocking=True)

                success = self.execute_task(task)
                
                if not success:
                    progress = self.state.get_task_progress()
                    if progress and progress.retry_count < config.MAX_RETRIES:
                        logger.info(f"Retrying task: {task}")
                        time.sleep(config.DELAY_BETWEEN_RETRIES * 60)
                        continue
                    else:
                        logger.error(f"Task failed after {config.MAX_RETRIES} attempts")

                time.sleep(config.DELAY_BETWEEN_TASKS * 60)

        except KeyboardInterrupt:
            print("\nShutdown requested...")
        finally:
            self.release_lock()
            print("Agent stopped.")

    def show_status(self) -> None:
        """Show current agent status."""
        summary = self.state.get_status_summary()
        rate_status = self.ratelimiter.get_status()

        print("\n" + "="*60)
        print("FREESCRUM AGENT STATUS")
        print("="*60)

        print("\nTask Queue:")
        print(f"  In Progress: {summary['in_progress'] or 'None'}")
        print(f"  Queue Length: {summary['queue_length']}")
        print(f"  Next Task: {summary['next_task'] or 'None'}")
        print(f"  Completed: {summary['completed_count']}")
        print(f"  Failed: {summary['failed_count']}")

        print("\nRate Limit Status:")
        print(f"  Calls (minute): {rate_status['calls_this_minute']}/{rate_status['limit_per_minute']}")
        print(f"  Calls (hour): {rate_status['calls_this_hour']}/{rate_status['limit_per_hour']}")
        print(f"  Minute resets: {rate_status['minute_resets_at']}")

        state = self.state.get_full_state()
        if state.queue:
            print("\nPending Tasks:")
            for i, t in enumerate(state.queue[:5], 1):
                print(f"  {i}. {t}")
            if len(state.queue) > 5:
                print(f"  ... and {len(state.queue) - 5} more")

        print("\n" + "="*60)

    def initialize(self) -> None:
        """Initialize task queue from ROADMAP."""
        count = self.state.initialize_from_roadmap()
        
        if count > 0:
            print(f"Initialized queue with {count} tasks from ROADMAP.md")
        else:
            print("No tasks found in ROADMAP.md or queue already initialized")

    def reset(self) -> None:
        """Reset agent state."""
        self.state.reset()
        self.ratelimiter.reset()
        print("Agent state reset.")


def main():
    parser = argparse.ArgumentParser(
        description="FreeScrum Autonomous Agent",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python agent.py --init          Initialize task queue from ROADMAP
  python agent.py                 Run next task in queue
  python agent.py --continuous    Run continuously
  python agent.py --task task-detail-modal  Run specific task
  python agent.py --status        Show current status
  python agent.py --reset         Reset agent state
        """
    )

    parser.add_argument("--continuous", "-c", action="store_true",
                        help="Run continuously (loop mode)")
    parser.add_argument("--task", "-t", type=str,
                        help="Run specific task ID")
    parser.add_argument("--status", "-s", action="store_true",
                        help="Show agent status")
    parser.add_argument("--init", "-i", action="store_true",
                        help="Initialize queue from ROADMAP")
    parser.add_argument("--reset", "-r", action="store_true",
                        help="Reset agent state")
    parser.add_argument("--model", "-m", type=str, default=config.MODEL,
                        help=f"Model to use (default: {config.MODEL})")

    args = parser.parse_args()

    config.MODEL = args.model
    agent = Agent()

    if args.reset:
        agent.reset()
        return

    if args.status:
        agent.show_status()
        return

    if args.init:
        agent.initialize()
        return

    if args.task:
        agent.acquire_lock()
        try:
            agent.execute_task(args.task)
        finally:
            agent.release_lock()
        return

    if args.continuous:
        agent.run_continuous()
    else:
        agent.run_single()


if __name__ == "__main__":
    main()
