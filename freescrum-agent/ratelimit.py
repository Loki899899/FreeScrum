"""
Rate limiting for API calls using token bucket algorithm.
"""
import time
import json
from pathlib import Path
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta
from typing import Optional
from filelock import FileLock

from config import config


@dataclass
class RateLimitState:
    """Tracks rate limiting state."""
    calls_this_minute: int = 0
    calls_this_hour: int = 0
    last_call_time: float = 0
    minute_reset_at: float = 0
    hour_reset_at: float = 0

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict) -> "RateLimitState":
        return cls(**data)


class RateLimiter:
    """
    Token bucket rate limiter with per-minute and per-hour limits.
    
    Uses big-pickle free tier limits:
    - 5 calls per minute (conservative)
    - 50 calls per hour (safe buffer)
    """

    def __init__(self, state_file: Optional[Path] = None):
        self.state_file = state_file or config.STATE_FILE
        self.lock_file = Path(str(self.state_file).replace(".json", "_ratelimit.lock"))
        self.state = self._load_state()

    def _load_state(self) -> RateLimitState:
        """Load state from file or create new."""
        rate_limit_file = Path(str(self.state_file).replace(".json", "_ratelimit.json"))
        
        if rate_limit_file.exists():
            try:
                with open(rate_limit_file) as f:
                    data = json.load(f)
                    state = RateLimitState.from_dict(data)
                    
                    now = time.time()
                    if now >= state.minute_reset_at:
                        state.calls_this_minute = 0
                        state.minute_reset_at = now + 60
                    if now >= state.hour_reset_at:
                        state.calls_this_hour = 0
                        state.hour_reset_at = now + 3600
                    
                    return state
            except (json.JSONDecodeError, KeyError):
                pass

        return RateLimitState(
            minute_reset_at=time.time() + 60,
            hour_reset_at=time.time() + 3600
        )

    def _save_state(self) -> None:
        """Save state to file."""
        rate_limit_file = Path(str(self.state_file).replace(".json", "_ratelimit.json"))
        with open(rate_limit_file, "w") as f:
            json.dump(self.state.to_dict(), f, indent=2)

    def _reset_if_needed(self) -> None:
        """Reset counters if time period has passed."""
        now = time.time()
        
        if now >= self.state.minute_reset_at:
            self.state.calls_this_minute = 0
            self.state.minute_reset_at = now + 60
        
        if now >= self.state.hour_reset_at:
            self.state.calls_this_hour = 0
            self.state.hour_reset_at = now + 3600

    def acquire(self, blocking: bool = True) -> bool:
        """
        Acquire a rate limit token.
        
        Args:
            blocking: If True, wait until a token is available.
                     If False, return immediately.
        
        Returns:
            True if token acquired, False if rate limited.
        """
        while True:
            self._reset_if_needed()
            
            if (self.state.calls_this_minute < config.RATE_LIMIT_MAX_PER_MINUTE and
                self.state.calls_this_hour < config.RATE_LIMIT_MAX_PER_HOUR):
                
                self.state.calls_this_minute += 1
                self.state.calls_this_hour += 1
                self.state.last_call_time = time.time()
                self._save_state()
                return True

            if not blocking:
                return False

            wait_time = self._calculate_wait_time()
            print(f"Rate limited. Waiting {wait_time:.1f} seconds...")
            time.sleep(min(wait_time, 60))

    def _calculate_wait_time(self) -> float:
        """Calculate how long to wait before next available token."""
        self._reset_if_needed()
        
        time_since_last = time.time() - self.state.last_call_time
        
        if self.state.calls_this_minute >= config.RATE_LIMIT_MAX_PER_MINUTE:
            return max(0, 60 - time_since_last)
        
        if self.state.calls_this_hour >= config.RATE_LIMIT_MAX_PER_HOUR:
            return max(0, 3600 - time_since_last)
        
        return config.RATE_LIMIT_COOLDOWN - time_since_last

    def near_limit(self) -> bool:
        """Check if approaching rate limit."""
        self._reset_if_needed()
        return (self.state.calls_this_minute >= config.RATE_LIMIT_MAX_PER_MINUTE - 2 or
                self.state.calls_this_hour >= config.RATE_LIMIT_MAX_PER_HOUR - 5)

    def time_until_reset(self) -> float:
        """Get seconds until rate limit resets."""
        self._reset_if_needed()
        return min(
            self.state.minute_reset_at - time.time(),
            self.state.hour_reset_at - time.time()
        )

    def get_status(self) -> dict:
        """Get current rate limit status."""
        self._reset_if_needed()
        return {
            "calls_this_minute": self.state.calls_this_minute,
            "calls_this_hour": self.state.calls_this_hour,
            "limit_per_minute": config.RATE_LIMIT_MAX_PER_MINUTE,
            "limit_per_hour": config.RATE_LIMIT_MAX_PER_HOUR,
            "minute_resets_at": datetime.fromtimestamp(self.state.minute_reset_at).isoformat(),
            "hour_resets_at": datetime.fromtimestamp(self.state.hour_reset_at).isoformat(),
        }

    def reset(self) -> None:
        """Reset rate limit counters."""
        self.state = RateLimitState(
            minute_reset_at=time.time() + 60,
            hour_reset_at=time.time() + 3600
        )
        self._save_state()
