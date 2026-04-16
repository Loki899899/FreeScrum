# FreeScrum Agent

An autonomous developer agent that continuously improves the FreeScrum project.

## Overview

The FreeScrum Agent is a Python-based automation system that:
- Reads tasks from the ROADMAP.md
- Implements features, fixes bugs, and adds tests
- Updates documentation
- Creates PRs for review
- Runs continuously or on-demand

## Prerequisites

- Python 3.11+
- Git
- [opencode CLI](https://opencode.ai)
- npm (for frontend build/test)

## Setup

```bash
# Navigate to agent directory
cd freescrum-agent

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

## Usage

### Initialize Task Queue

First, initialize the agent with tasks from ROADMAP.md:

```bash
python agent.py --init
```

### Run Single Task

Execute the next task in the queue:

```bash
python agent.py
```

### Run Specific Task

Execute a specific task by ID:

```bash
python agent.py --task task-detail-modal
```

### Continuous Mode

Run continuously, processing tasks one after another:

```bash
python agent.py --continuous
```

### Check Status

View current agent status:

```bash
python agent.py --status
```

### Reset State

Reset all agent state:

```bash
python agent.py --reset
```

## Configuration

Edit `config.py` to customize:

| Setting | Default | Description |
|---------|---------|-------------|
| `MODEL` | `opencode/big-pickle` | AI model to use |
| `DELAY_BETWEEN_TASKS` | `3` | Minutes between tasks |
| `MAX_RETRIES` | `2` | Retry attempts per task |
| `RATE_LIMIT_COOLDOWN` | `30` | Seconds between API calls |

## Rate Limiting

The agent uses token bucket rate limiting:
- **5 calls per minute** (conservative)
- **50 calls per hour** (safe buffer)

Adjust in `config.py` based on your plan limits.

## Workflow

1. Agent picks next task from queue
2. Creates feature branch: `agent/feat-<task-id>`
3. Runs opencode with task prompt
4. Verifies build (`npm run build`)
5. Verifies tests (`npm run test:run`)
6. Creates PR (if `AUTO_CREATE_PR=true`)
7. Moves to next task

## Task Queue

Tasks are read from `ROADMAP.md` at the project root.

Format in ROADMAP:
```markdown
- [ ] task-name-here
```

The agent automatically:
- Skips completed tasks (`- [x]`)
- Tracks progress in `state.json`
- Updates ROADMAP when tasks complete

## Safety Features

- **Lock file**: Prevents concurrent runs
- **Rate limiting**: Prevents API overuse
- **Build verification**: Ensures code compiles
- **Test verification**: Ensures tests pass
- **Retry logic**: Retries failed tasks up to `MAX_RETRIES`
- **Graceful shutdown**: Cleans up on Ctrl+C

## Files

```
freescrum-agent/
├── agent.py           # Main orchestrator
├── config.py           # Configuration
├── state.py            # Task queue management
├── ratelimit.py        # Rate limiting
├── gitutils.py         # Git operations
├── prompt_builder.py   # AI prompt generation
├── requirements.txt    # Python dependencies
├── state.json          # Persistent state (created)
└── README.md           # This file
```

## Troubleshooting

### "Another instance is running"
Remove the lock file:
```bash
rm freescrum-agent/.lock
```

### Rate limit errors
Wait for the rate limit to reset (shown in status), or adjust limits in `config.py`.

### Build/test failures
The agent will log failures and skip to next task after retries exhausted.

## Contributing

The agent follows the same commit conventions as FreeScrum:
- `feat:` - New agent features
- `fix:` - Bug fixes
- `chore:` - Maintenance
