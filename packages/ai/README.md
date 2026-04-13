<!-- @format -->

# agent-design-ai

Python AI completion service for the Agent Design Platform. Provides field-level
suggestion endpoints used by the Hono API layer.

## Setup

```bash
cd packages/ai
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e .            # installs all dependencies from pyproject.toml
cp .env.example .env
```

> **Every terminal session** that runs the service must activate the venv first.
> Packages installed via `pip install -e .` are only available inside the venv.

## Run

```bash
# Make sure the venv is active first:
source .venv/bin/activate
uvicorn src.main:app --host 0.0.0.0 --port 8787 --reload
```

## Endpoints

| Method | Path        | Description                             |
| ------ | ----------- | --------------------------------------- |
| POST   | `/complete` | Request AI field completion for a layer |
| GET    | `/health`   | Health check                            |

### POST /complete

**Request body** (JSON):

```json
{
  "specId": "spec-123",
  "layerNumber": 1,
  "fieldName": "goal",
  "currentValue": null,
  "layerContext": { "humanNeed": "developers need faster code review" },
  "specContext": { "name": "Code Review Agent", "goal": "automate PR review" }
}
```

**Response**:

```json
{
  "specId": "spec-123",
  "layerNumber": 1,
  "suggestions": [
    {
      "fieldName": "goal",
      "suggestedValue": "Automate pull request review to reduce review cycle time by 60%",
      "reasoning": "Based on the human need (faster code review) and spec name, a measurable goal grounded in time savings is appropriate.",
      "confidence": 0.85
    }
  ],
  "agentThoughts": "The spec is early-stage with partial Layer 1 context..."
}
```

## Integration

The Hono API (`apps/api`) calls this service at its base URL. Set the base URL
via the `AI_SERVICE_URL` environment variable in `apps/api`.
