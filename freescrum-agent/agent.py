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
import shutil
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
    checkout_branch,
    get_branch_exists,
    commit,
    push_branch,
    create_pr,
    has_uncommitted_changes,
    get_commit_message,
    merge_branch_to_main,
    get_remote_url,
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

    def __init__(self, verbose: bool = False):
        self.state = StateManager()
        self.ratelimiter = RateLimiter()
        self.prompt_builder = PromptBuilder()
        self.shutdown_requested = False
        self.project_root = config.PROJECT_ROOT
        self.verbose = verbose
        
        if verbose:
            logger.setLevel(logging.DEBUG)
            logger.debug("Verbose logging enabled")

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
        logger.info("Initializing opencode session")
        logger.info(f"Using model: {config.MODEL}")
        logger.info(f"Working directory: {self.project_root}")
        logger.info(f"Timeout: {timeout} seconds")
        
        print(f"\n{'='*60}")
        print("Starting opencode session...")
        print(f"Model: {config.MODEL}")
        print(f"Timeout: {timeout} seconds")
        print(f"{'='*60}\n")

        try:
            cmd = [
                "opencode",
                "run",
                "--model", config.MODEL,
                "--",
                prompt
            ]
            
            logger.debug(f"Running command: {' '.join(cmd[:4])}...")

            result = subprocess.run(
                cmd,
                cwd=self.project_root,
                timeout=timeout,
                env={**os.environ, "OPENCODE_PROJECT": str(self.project_root)},
            )

            logger.info(f"opencode exited with code: {result.returncode}")
            return result.returncode == 0

        except subprocess.TimeoutExpired:
            logger.error(f"opencode timed out after {timeout} seconds")
            return False
        except Exception as e:
            logger.error(f"Error running opencode: {e}")
            logger.exception("Full traceback:")
            return False

    def _get_npm_command(self) -> list:
        """Get the npm command for this platform."""
        # Use npm.cmd on Windows (sh.exe git bash)
        if os.name == "nt" or shutil.which("npm.cmd"):
            return ["npm.cmd", "run"]
        return ["npm", "run"]

    def _run_npm_command(self, command: str, timeout: int = 60) -> tuple:
        """
        Run an npm command with proper handling.
        
        Returns:
            (success: bool, message: str)
        """
        try:
            npm_cmd = self._get_npm_command()
            cmd = npm_cmd + [command]
            logger.debug(f"Running: {' '.join(cmd)}")
            
            if os.name == "nt":
                import ctypes
                CREATE_NO_WINDOW = 0x08000000
                process = subprocess.Popen(
                    cmd,
                    cwd=config.FRONTEND_PATH,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True,
                    creationflags=CREATE_NO_WINDOW,
                )
            else:
                process = subprocess.Popen(
                    cmd,
                    cwd=config.FRONTEND_PATH,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True,
                )
            
            try:
                stdout, stderr = process.communicate(timeout=timeout)
                return process.returncode == 0, stdout, stderr
            except subprocess.TimeoutExpired:
                logger.warning(f"Command timed out after {timeout}s, killing process...")
                process.kill()
                try:
                    process.communicate(timeout=5)
                except subprocess.TimeoutExpired:
                    logger.warning("Process did not terminate, forcing kill")
                    if os.name == "nt":
                        os.system(f"taskkill /F /PID {process.pid} >NUL 2>&1")
                    else:
                        process.kill()
                return False, "", "Process timed out"
                
        except FileNotFoundError:
            return False, "", "npm not found"
        except Exception as e:
            logger.error(f"Command error: {e}")
            return False, "", str(e)

    def verify_build(self) -> bool:
        """Verify frontend builds successfully."""
        logger.info("Starting build verification")
        print("\nVerifying build...")
        
        if not config.FRONTEND_PATH.exists():
            logger.error(f"Frontend path does not exist: {config.FRONTEND_PATH}")
            return False
        
        package_json = config.FRONTEND_PATH / "package.json"
        if not package_json.exists():
            logger.error(f"package.json not found: {package_json}")
            return False
        
        success, stdout, stderr = self._run_npm_command("build", timeout=120)
        
        if success:
            logger.info("Build verification: PASSED")
            print("[PASS] Build successful")
            return True
        else:
            logger.error("Build verification: FAILED")
            logger.error(f"Build stderr: {stderr[-500:] if stderr else 'N/A'}")
            print("[FAIL] Build failed")
            print(stderr[-500:] if stderr else "")
            return False

    def verify_tests(self) -> bool:
        """Verify frontend tests pass."""
        logger.info("Starting test verification")
        print("\nVerifying tests...")
        
        success, stdout, stderr = self._run_npm_command("test:run", timeout=60)
        
        if success:
            logger.info("Test verification: PASSED")
            print("[PASS] Tests passed")
            return True
        else:
            logger.error("Test verification: FAILED")
            logger.error(f"Test stderr: {stderr[-500:] if stderr else 'N/A'}")
            print("[FAIL] Tests failed")
            print(stderr[-500:] if stderr else "")
            return False

    def verify_build_resilient(self) -> bool:
        """Resilient build verification that catches exceptions."""
        try:
            return self.verify_build()
        except Exception as e:
            logger.warning(f"Build verification threw exception: {e}")
            return False

    def verify_tests_resilient(self) -> bool:
        """Resilient test verification that catches exceptions."""
        try:
            return self.verify_tests()
        except Exception as e:
            logger.warning(f"Test verification threw exception: {e}")
            return False

    def execute_task(self, task_id: str) -> bool:
        """
        Execute a single task.
        
        Args:
            task_id: Task to execute
        
        Returns:
            True if successful, False otherwise
        """
        logger.info("="*60)
        logger.info(f"STARTING TASK: {task_id}")
        logger.info("="*60)
        
        print(f"\n{'='*60}")
        print(f"EXECUTING TASK: {task_id}")
        print(f"{'='*60}")

        progress = self.state.start_task(task_id)
        branch_name = progress.branch
        logger.info(f"Branch name: {branch_name}")

        try:
            logger.info("Step 1/6: Checking out main branch")
            logger.debug("Calling checkout_main()")
            checkout_main()
            
            logger.info("Step 2/6: Setting up branch")
            if get_branch_exists(branch_name):
                logger.info(f"Branch {branch_name} exists, checking out")
                print(f"Branch {branch_name} exists, using it")
                checkout_branch(branch_name)
            else:
                logger.info(f"Creating new branch: {branch_name}")
                create_branch(branch_name)

            logger.info("Step 3/6: Building opencode prompt")
            prompt = self.prompt_builder.build_task_prompt(task_id)
            logger.debug(f"Prompt length: {len(prompt)} characters")

            logger.info("Step 4/6: Running opencode")
            logger.info("This may take several minutes...")
            success = self.run_opencode(prompt, timeout=config.OPENCODE_TIMEOUT)
            
            if not success:
                logger.warning("opencode session did not return success")
                
                # Check if work was actually completed despite timeout
                if has_uncommitted_changes():
                    logger.info("opencode timed out but changes were made, checking if work is complete...")
                    
                    # Verify the work
                    if self.verify_build():
                        logger.info("Build passes despite timeout - work appears complete")
                        success = True
                    else:
                        logger.error("Build failed - work incomplete")
                        return False
                else:
                    logger.warning("No changes made - task truly failed")
                    return False

            logger.info("Step 5/6: Committing changes")
            if has_uncommitted_changes():
                # Check if there are existing commits (opencode may have committed)
                _, stdout, _ = run_git("rev-parse", "HEAD", check=False)
                if stdout:
                    # There are existing commits, check if uncommitted changes match last commit
                    msg = get_commit_message()
                    logger.info(f"Changes exist, last commit: {msg[:50] if msg else 'none'}...")
                    commit(msg)
                else:
                    # First commit
                    msg = get_commit_message()
                    if msg:
                        logger.info(f"Creating first commit: {msg[:50]}...")
                        commit(msg)
                    else:
                        logger.warning("No commit message found, skipping commit")
            else:
                logger.info("No uncommitted changes to commit")

            logger.info("Step 6/6: Verifying build and tests")
            if not self.verify_build():
                logger.error("Build verification failed")
                return False

            if not self.verify_tests():
                logger.error("Test verification failed")
                return False

            # Step 7: Merge to main (if enabled)
            if config.AUTO_MERGE_TO_MAIN:
                logger.info("Step 7/7: Merging to main")
                try:
                    if merge_branch_to_main(branch_name, delete_after=True):
                        logger.info("Successfully merged to main")
                        
                        # Push main if remote exists
                        if get_remote_url():
                            logger.info("Pushing main to remote")
                            push_branch("main")
                        else:
                            logger.warning("No remote configured - skipping push")
                    else:
                        logger.error("Merge failed - keeping branch for review")
                        # Don't fail the task - mark complete without merge
                        self.state.complete_task(task_id, None)
                        return True
                except GitError as e:
                    logger.error(f"Merge error: {e}")
                    # Don't fail the task - mark complete without merge
                    self.state.complete_task(task_id, None)
                    return True
            else:
                # Just push the feature branch if remote exists
                if get_remote_url():
                    logger.info(f"Pushing branch: {branch_name}")
                    push_branch(branch_name)

            self.state.complete_task(task_id, None)
            
            logger.info("="*60)
            logger.info(f"TASK COMPLETE: {task_id}")
            logger.info("="*60)
            
            print(f"\n{'='*60}")
            print(f"✓ TASK COMPLETE: {task_id}")
            print(f"{'='*60}\n")

            return True

        except GitError as e:
            logger.error(f"Git error: {e}")
            self.state.fail_task(task_id, str(e))
            return False
        except Exception as e:
            logger.error(f"Task execution error: {e}")
            logger.exception("Full traceback:")
            self.state.fail_task(task_id, str(e))
            return False

    def run_single(self) -> bool:
        """Run a single task from the queue."""
        logger.info("Starting single task execution")
        
        if not self.acquire_lock():
            return False

        try:
            task = self.state.get_next_task()
            logger.info(f"Next task in queue: {task}")
            
            if not task:
                print("No tasks in queue. Run --init to load from ROADMAP.")
                return False

            return self.execute_task(task)

        finally:
            self.release_lock()

    def run_continuous(self) -> None:
        """Run tasks continuously."""
        logger.info("Starting continuous mode")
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
        state = self.state.get_full_state()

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

        if state.queue:
            print("\nPending Tasks:")
            for i, t in enumerate(state.queue[:5], 1):
                print(f"  {i}. {t}")
            if len(state.queue) > 5:
                print(f"  ... and {len(state.queue) - 5} more")

        if state.failed:
            print("\nFailed Tasks:")
            for i, t in enumerate(state.failed[:10], 1):
                print(f"  {i}. {t}")
            if len(state.failed) > 10:
                print(f"  ... and {len(state.failed) - 10} more")
            print("\n  Use --retry to requeue failed tasks")

        print("\n" + "="*60)

    def show_failed(self) -> None:
        """Show all failed tasks with their error messages."""
        state = self.state.get_full_state()

        print("\n" + "="*60)
        print("FAILED TASKS")
        print("="*60)

        if not state.failed:
            print("\nNo failed tasks!")
            return

        for i, task_id in enumerate(state.failed, 1):
            print(f"\n{i}. {task_id}")
            print("   Use --retry to requeue this task")

        print("\n" + "="*60)
        print(f"Total: {len(state.failed)} failed task(s)")
        print("="*60)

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

    def retry_failed(self) -> int:
        """Move all failed tasks back to the queue."""
        state = self.state.get_full_state()
        
        if not state.failed:
            print("No failed tasks to retry!")
            return 0

        count = 0
        for task_id in list(state.failed):
            if self.state.retry_task(task_id):
                print(f"Requeued: {task_id}")
                count += 1

        print(f"\nRequeued {count} failed task(s)")
        return count

    def retry_task(self, task_id: str) -> bool:
        """Retry a specific failed task."""
        if self.state.retry_task(task_id):
            print(f"Requeued: {task_id}")
            return True
        print(f"Task '{task_id}' is not in failed list")
        return False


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
  python agent.py --failed        Show failed tasks
  python agent.py --retry        Retry all failed tasks
  python agent.py --retry task-id Retry specific failed task
  python agent.py --reset         Reset agent state
  python agent.py -v             Run with verbose logging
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
    parser.add_argument("--failed", "-f", action="store_true",
                        help="Show failed tasks")
    parser.add_argument("--retry", action="store_true",
                        help="Retry failed tasks")
    parser.add_argument("--retry-task", type=str,
                        help="Retry a specific failed task")
    parser.add_argument("--model", "-m", type=str, default=config.MODEL,
                        help=f"Model to use (default: {config.MODEL})")
    parser.add_argument("--timeout", type=int, default=config.OPENCODE_TIMEOUT,
                        help=f"opencode timeout in seconds (default: {config.OPENCODE_TIMEOUT})")
    parser.add_argument("--verbose", "-v", action="store_true",
                        help="Enable verbose (debug) logging")

    args = parser.parse_args()

    config.MODEL = args.model
    config.OPENCODE_TIMEOUT = args.timeout
    
    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)
        logging.info("Verbose logging enabled")
    
    agent = Agent(verbose=args.verbose)

    if args.reset:
        agent.reset()
        return

    if args.status:
        agent.show_status()
        return

    if args.failed:
        agent.show_failed()
        return

    if args.retry:
        agent.retry_failed()
        return

    if args.retry_task:
        agent.retry_task(args.retry_task)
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
