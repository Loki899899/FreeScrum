"""
Configuration settings for the FreeScrum Agent.
"""
import os
from pathlib import Path
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Config:
    """Agent configuration settings."""

    PROJECT_ROOT: Path = Path(__file__).parent.parent.resolve()

    MODEL: str = "opencode/big-pickle"

    OPENCODE_TIMEOUT: int = 600

    DELAY_BETWEEN_TASKS: int = 3
    DELAY_AFTER_RATE_LIMIT: int = 5
    DELAY_BETWEEN_RETRIES: int = 2

    MAX_RETRIES: int = 2

    RATE_LIMIT_MAX_PER_MINUTE: int = 5
    RATE_LIMIT_MAX_PER_HOUR: int = 50
    RATE_LIMIT_COOLDOWN: int = 30

    BRANCH_PREFIX: str = "agent/feat-"
    AUTO_MERGE_TO_MAIN: bool = True
    AUTO_PUSH: bool = True
    AUTO_CREATE_PR: bool = True

    LOCK_FILE: Path = Path(__file__).parent / ".lock"
    STATE_FILE: Path = Path(__file__).parent / "state.json"
    LOG_FILE: Path = Path(__file__).parent / "agent.log"

    ROADMAP_PATH: Path = PROJECT_ROOT / "ROADMAP.md"
    FRONTEND_PATH: Path = PROJECT_ROOT / "frontend"
    BACKEND_PATH: Path = PROJECT_ROOT / "backend"

    GITHUB_REPO: Optional[str] = None

    def ensure_directories(self) -> None:
        """Ensure agent directory exists."""
        self.PROJECT_ROOT.mkdir(parents=True, exist_ok=True)


config = Config()


def load_from_env(cls: type) -> None:
    """Load configuration from environment variables."""
    for field_name, field_value in cls.__annotations__.items():
        env_key = field_name
        env_value = os.environ.get(env_key)
        if env_value is not None:
            if field_value == int:
                setattr(cls, field_name, int(env_value))
            elif field_value == bool:
                setattr(cls, field_name, env_value.lower() == "true")
            elif field_value == Path:
                setattr(cls, field_name, Path(env_value))
            else:
                setattr(cls, field_name, env_value)


load_from_env(Config)
