from pydantic import BaseModel, Field


class CompletionRequest(BaseModel):
    specId: str
    layerNumber: int = Field(ge=1, le=9)
    fieldName: str
    currentValue: str | None = None
    layerContext: dict = Field(default_factory=dict)
    specContext: dict = Field(default_factory=dict)


class FieldSuggestion(BaseModel):
    fieldName: str = Field(description="The field this suggestion applies to")
    suggestedValue: str = Field(description="The suggested value for the field")
    reasoning: str = Field(description="Why this value was suggested given the context")
    confidence: float = Field(
        ge=0.0,
        le=1.0,
        description="Confidence score from 0.0 (uncertain) to 1.0 (highly confident)",
    )


class AgentCompletionOutput(BaseModel):
    """Structured output schema used by the Agno agent."""

    suggestions: list[FieldSuggestion] = Field(
        description="One or more field suggestions. Always include at least one for the requested field."
    )
    agentThoughts: str | None = Field(
        None,
        description="Brief reasoning about the overall spec context and what informed these suggestions.",
    )


class CompletionResponse(BaseModel):
    specId: str
    layerNumber: int
    suggestions: list[FieldSuggestion]
    agentThoughts: str | None = None


# ── Phase 3: Task Execution ─────────────────────────────────────────────────


class ExecutionStep(BaseModel):
    stepNumber: int
    stepType: str  # "tool_call" | "tool_result" | "agent_response" | "error"
    content: str
    metadata: dict | None = None


class TaskExecutionRequest(BaseModel):
    taskId: str
    specId: str
    title: str
    description: str | None = None
    input: dict | None = None


class TaskExecutionResponse(BaseModel):
    taskId: str
    result: dict
    steps: list[ExecutionStep]
