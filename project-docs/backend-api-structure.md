<!-- @format -->

# Backend API Structure - Agent design

````python
"""
Agent Design Studio - FastAPI Backend
"""

from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime
import json

from agno.agent import Agent
from agno.models.claude import Claude

# Import your existing modules
from agent_spec import AgentDesignSpec, PurposeLayer, IdentityLayer  # etc.
from agent_factory import AgentFactory

app = FastAPI(
    title="Agent Design Studio",
    description="Web interface for designing, managing, and executing Agno agents",
    version="1.0.0"
)

# ═════════════════════════════════════════════════════════════════════════════
# MODELS
# ═════════════════════════════════════════════════════════════════════════════

class PurposeLayerUpdate(BaseModel):
    human_need: Optional[str] = None
    human_gain: Optional[str] = None
    goal: Optional[str] = None
    success_in_human_terms: Optional[str] = None
    complementarity_boundary: Optional[str] = None
    role_archetype: Optional[str] = None
    human_in_loop_requirement: Optional[str] = None


class IdentityLayerUpdate(BaseModel):
    role_archetype: Optional[str] = None
    cognitive_orientation: Optional[str] = None
    theory_of_mind_needed: Optional[bool] = None
    theory_of_mind_scope: Optional[str] = None
    tools_held: Optional[List[str]] = None
    tools_excluded: Optional[List[str]] = None
    model_heaviness: Optional[str] = None
    model_selection: Optional[str] = None
    temperature: Optional[float] = None
    reasoning_enabled: Optional[bool] = None
    explicitly_out_of_scope: Optional[List[str]] = None


class AICompletionRequest(BaseModel):
    """Request for AI to complete a partially-filled layer"""
    layer_number: int = Field(..., ge=1, le=9)
    context: Optional[str] = None  # Additional context for AI
    focus_areas: Optional[List[str]] = None  # Specific fields to focus on


class TaskAssignment(BaseModel):
    """Assign a task to an agent"""
    task_name: str
    task_description: str
    task_input: Optional[Dict[str, Any]] = None
    priority: Optional[int] = 5


class SpecCreate(BaseModel):
    """Create a new agent specification"""
    name: str
    phase: Optional[int] = 1
    tags: Optional[List[str]] = None
    initial_layer_data: Optional[Dict[str, Any]] = None


# ═════════════════════════════════════════════════════════════════════════════
# API ENDPOINTS
# ═════════════════════════════════════════════════════════════════════════════

# --- SPEC MANAGEMENT ---

@app.post("/api/specs", response_model=Dict[str, Any])
async def create_spec(spec: SpecCreate, user_id: UUID = Depends(get_current_user)):
    """Create a new agent specification"""
    # Insert into database
    # Return created spec with empty layers
    pass


@app.get("/api/specs", response_model=List[Dict[str, Any]])
async def list_specs(
    status: Optional[str] = None,
    tags: Optional[List[str]] = None,
    created_by: Optional[UUID] = None,
    min_completion: Optional[int] = None
):
    """List agent specifications with filtering"""
    # Query with filters
    # Return list of specs with completion percentages
    pass


@app.get("/api/specs/{spec_id}", response_model=Dict[str, Any])
async def get_spec(spec_id: UUID):
    """Get full specification with all layers"""
    # Return complete spec with all 9 layers
    pass


@app.get("/api/specs/{spec_id}/completion", response_model=Dict[str, Any])
async def get_completion_status(spec_id: UUID):
    """Get completion percentage for each layer"""
    # Calculate and return completion status
    pass


# --- LAYER MANAGEMENT ---

@app.put("/api/specs/{spec_id}/layer/1/purpose")
async def update_purpose_layer(spec_id: UUID, layer: PurposeLayerUpdate):
    """Update Layer 1: Purpose"""
    # Validate input
    # Update database
    # Calculate new completion percentage
    # Log to audit trail
    # Create version snapshot if significant change
    pass


@app.put("/api/specs/{spec_id}/layer/2/identity")
async def update_identity_layer(spec_id: UUID, layer: IdentityLayerUpdate):
    """Update Layer 2: Identity"""
    pass


# ... similar endpoints for layers 3-9


# --- AI COMPLETION ASSISTANCE ---

@app.post("/api/specs/{spec_id}/complete", response_model=Dict[str, Any])
async def ai_complete_layer(
    spec_id: UUID,
    request: AICompletionRequest,
    background_tasks: BackgroundTasks,
    user_id: UUID = Depends(get_current_user)
):
    """
    Request AI assistance to complete a partially-filled layer.
    Returns suggestions for filling in missing fields.
    """
    # Load current spec state
    spec = await load_spec(spec_id)

    # Build completion prompt based on layer
    prompt = build_completion_prompt(spec, request)

    # Call AI completion agent
    completion_agent = create_completion_assistant()

    response = await completion_agent.arun(
        message=prompt,
        stream=False
    )

    # Parse structured response
    suggestions = parse_completion_suggestions(response.content, request.layer_number)

    # Log to audit trail
    await log_ai_completion(spec_id, request.layer_number, prompt, response)

    return {
        "layer_number": request.layer_number,
        "suggestions": suggestions,
        "confidence": response.confidence if hasattr(response, 'confidence') else None,
        "reasoning": response.reasoning if hasattr(response, 'reasoning') else None
    }


@app.post("/api/specs/{spec_id}/complete-and-apply")
async def ai_complete_and_apply(
    spec_id: UUID,
    request: AICompletionRequest,
    user_id: UUID = Depends(get_current_user)
):
    """
    AI completes the layer AND applies the changes.
    Creates a new version automatically.
    """
    # Get suggestions
    suggestions = await ai_complete_layer(spec_id, request)

    # Apply to spec
    await apply_layer_updates(spec_id, request.layer_number, suggestions["suggestions"])

    # Create version
    version_id = await create_version(spec_id, "AI completion applied")

    return {
        "applied": True,
        "version_id": version_id,
        **suggestions
    }


# --- VERSION CONTROL ---

@app.get("/api/specs/{spec_id}/versions", response_model=List[Dict[str, Any]])
async def list_versions(spec_id: UUID):
    """List all versions of a specification"""
    pass


@app.get("/api/specs/{spec_id}/versions/{version_number}")
async def get_version(spec_id: UUID, version_number: int):
    """Get a specific version snapshot"""
    pass


@app.post("/api/specs/{spec_id}/versions")
async def create_version(
    spec_id: UUID,
    version_note: str,
    user_id: UUID = Depends(get_current_user)
):
    """Create a new version snapshot"""
    pass


@app.post("/api/specs/{spec_id}/rollback/{version_number}")
async def rollback_to_version(spec_id: UUID, version_number: int):
    """Rollback spec to a previous version"""
    pass


# --- TASK ASSIGNMENT & EXECUTION ---

@app.post("/api/specs/{spec_id}/tasks")
async def assign_task(
    spec_id: UUID,
    task: TaskAssignment,
    user_id: UUID = Depends(get_current_user)
):
    """Assign a task to an agent"""
    # Check if spec is approved
    spec = await load_spec(spec_id)
    if spec.status != "approved":
        raise HTTPException(400, "Cannot assign tasks to unapproved specs")

    # Create task in queue
    task_id = await create_task(spec_id, task)

    # Log to audit trail
    await log_audit(spec_id, "task_assigned", {"task_id": task_id})

    return {"task_id": task_id, "status": "queued"}


@app.post("/api/tasks/{task_id}/execute")
async def execute_task(task_id: UUID, background_tasks: BackgroundTasks):
    """Execute a queued task"""
    # Load task
    task = await load_task(task_id)

    # Load spec
    spec = await load_spec(task.spec_id)

    # Create agent from spec
    agent = await create_agent_from_spec(spec)

    # Execute task
    background_tasks.add_task(execute_task_background, task_id, agent, task)

    return {"task_id": task_id, "status": "running"}


@app.get("/api/tasks/{task_id}", response_model=Dict[str, Any])
async def get_task_status(task_id: UUID):
    """Get task execution status and results"""
    pass


@app.get("/api/tasks/{task_id}/steps")
async def get_task_steps(task_id: UUID):
    """Get detailed execution steps for a task"""
    pass


# --- AUDIT & MONITORING ---

@app.get("/api/specs/{spec_id}/audit-log")
async def get_audit_log(spec_id: UUID):
    """Get complete audit trail for a spec"""
    pass


@app.get("/api/dashboard/stats")
async def get_dashboard_stats():
    """Get overview statistics"""
    # Total specs by status
    # Completion percentages
    # Recent activity
    # Tasks pending/running/completed
    pass


# ═════════════════════════════════════════════════════════════════════════════
# AI COMPLETION ASSISTANT
# ═════════════════════════════════════════════════════════════════════════════

def create_completion_assistant() -> Agent:
    """
    Create an AI assistant that helps complete specification layers.
    This agent has deep knowledge of the 9-layer design framework.
    """

    instructions = """
You are an Agent Design Assistant. Your role is to help users complete their agent design specifications.

You have deep expertise in the 9-layer agent design framework:
- Layer 1 (Purpose): Why does this agent exist?
- Layer 2 (Identity): What is this agent?
- Layer 3 (Specification): What does done look like?
- Layer 4 (Context): What does the agent know, and when?
- Layer 5 (Trust): How do outputs become trustworthy?
- Layer 6 ( Safety): What happens when things go wrong?
- Layer 7 (Ecosystem): What surrounds this agent?
- Layer 8 (Improvement): How does this agent get better over time?
- Layer 9 (Human Enrichment): Is every human more capable after engaging?

When asked to complete a layer:
1. Analyze the existing partial content
2. Identify what's missing or could be improved
3. Provide specific, actionable suggestions
4. Explain your reasoning
5. Highlight any potential issues or trade-offs

Always maintain the rigor of the design framework. Unanswered questions are failure modes.

Format your suggestions as structured JSON that can be applied directly to the layer.
"""

    return Agent(
        name="DesignCompletionAssistant",
        model=Claude(id="claude-3-opus"),
        instructions=instructions,
        markdown=True
    )


def build_completion_prompt(spec: Dict, request: AICompletionRequest) -> str:
    """Build the prompt for AI completion"""

    layer_names = {
        1: "Purpose",
        2: "Identity",
        3: "Specification",
        4: "Context",
        5: "Trust",
        6: "Safety",
        7: "Ecosystem",
        8: "Improvement",
        9: "Human Enrichment"
    }

    prompt = f"""
Complete Layer {request.layer_number}: {layer_names[request.layer_number]}

Agent Name: {spec['name']}
Agent Status: {spec['status']}
Agent Phase: {spec.get('phase', 'Not specified')}

Current Layer Content:
{json.dumps(spec.get(f'layer_{request.layer_number}', {}), indent=2)}

Other Completed Layers (for context):
"""

    for layer_num in range(1, 10):
        if layer_num != request.layer_number and spec.get(f'layer_{layer_num}'):
            prompt += f"\nLayer {layer_num}: {json.dumps(spec.get(f'layer_{layer_num}', {}), indent=2)[:500]}...\n"

    if request.context:
        prompt += f"\nAdditional Context: {request.context}\n"

    if request.focus_areas:
        prompt += f"\nFocus on these fields: {', '.join(request.focus_areas)}\n"

    prompt += """

Provide your suggestions as a JSON object with the fields that should be added or updated.
Include a brief explanation of your reasoning.

Format:
```json
{
  "suggestions": {
    "field_name": "suggested_value",
    ...
  },
  "reasoning": "Explanation of suggestions",
  "warnings": ["Any potential issues to consider"]
}
````

"""

    return prompt

async def execute_task_background(task_id: UUID, agent: Agent, task: Dict):
"""Execute task in background and record steps"""
import asyncio
from datetime import datetime

    # Update task status
    await update_task_status(task_id, "running")

    try:
        # Execute with agent
        response = await agent.arun(
            message=task['task_description'],
            stream=False
        )

        # Record steps (simplified - would capture actual agent steps)
        await record_task_step(task_id, 1, "reasoning", "Agent processing", response.content)

        # Update task with results
        await update_task_status(task_id, "completed", result=response.content)

    except Exception as e:
        await update_task_status(task_id, "failed", error=str(e))

    finally:
        # Record completion
        await log_audit(task['spec_id'], "task_completed", {"task_id": task_id})

# ═════════════════════════════════════════════════════════════════════════════

# HELPER FUNCTIONS

# ═════════════════════════════════════════════════════════════════════════════

async def load_spec(spec_id: UUID) -> Dict:
"""Load spec with all layers from database""" # Implementation would query database
pass

async def calculate_completion(spec_id: UUID) -> Dict[int, int]:
"""Calculate completion percentage for each layer""" # Check which required fields are filled
pass

async def create_version(spec_id: UUID, note: str) -> UUID:
"""Create a version snapshot"""
pass

async def log_audit(spec_id: UUID, action: str, details: Dict):
"""Log action to audit trail"""
pass

async def create_agent_from_spec(spec: Dict) -> Agent:
"""Create Agno agent from specification""" # Convert database record to AgentDesignSpec # Use AgentFactory to create agent
pass

# Database connection and auth dependencies

async def get_current_user(): # Implement based on your auth system
pass

```

```
