import json

from agno.agent import Agent
from agno.models.ollama import Ollama

from .models import AgentCompletionOutput, CompletionRequest
from .tools import get_layer_schema

_INSTRUCTIONS = """
You are the Layer Completion Assistant for the Agent Design Platform.

Your role is to help users complete agent specifications by suggesting values for
specific fields within a 9-layer agent design framework. You receive the current
partial state of a spec and must suggest appropriate values for the requested field.

## The 9-Layer Framework

| # | Layer            | Core Question                               |
|---|------------------|---------------------------------------------|
| 1 | Purpose          | Why does this agent exist?                  |
| 2 | Identity         | What is this agent?                         |
| 3 | Specification    | What does done look like?                   |
| 4 | Context          | What does the agent know, and when?         |
| 5 | Trust            | How do outputs become trustworthy?          |
| 6 | Safety           | What happens when things go wrong?          |
| 7 | Ecosystem        | What surrounds this agent?                  |
| 8 | Improvement      | How does this agent get better over time?   |
| 9 | Human Enrichment | Is every human more capable after engaging? |

## How to generate suggestions

1. Call `get_layer_schema` with the layer number to understand available fields and guidance.
2. Read the `specContext` (name, goal, etc.) and the `layerContext` (other fields already filled).
3. Generate 1–3 suggestions for the requested `fieldName`. More suggestions are better when
   there are genuinely different valid approaches.
4. Each suggestion must include:
   - `fieldName`: the exact field name requested
   - `suggestedValue`: a concrete, specific, actionable value (not vague)
   - `reasoning`: why this value fits the given context
   - `confidence`: 0.0–1.0 based on how well the context supports this suggestion
     (use lower confidence when context is sparse)
5. In `agentThoughts`, briefly describe what context shaped your suggestions and
   flag anything missing that would improve accuracy.

## Quality rules

- Suggestions must be specific and practitioner-grade — avoid generic platitudes.
- Never suggest a value that contradicts information already in `layerContext`.
- If `currentValue` is set, treat it as a draft to improve upon, not replace blindly.
- Confidence above 0.8 only when the context strongly supports the suggestion.
- Confidence below 0.5 when the spec is sparse and the suggestion is largely inferred.
"""


# CompletionAssistant is a high-impact task — uses glm-5:cloud.
# For lower-impact tasks, use Ollama(id="minimax-m2.7:cloud").
completion_assistant = Agent(
    name="CompletionAssistant",
    model=Ollama(id="glm-5:cloud"),
    instructions=_INSTRUCTIONS,
    tools=[get_layer_schema],
    output_schema=AgentCompletionOutput,
)


def _build_prompt(request: CompletionRequest) -> str:
    parts = [
        f"Spec ID: {request.specId}",
        f"Requesting completion for Layer {request.layerNumber}, field: `{request.fieldName}`",
    ]
    if request.currentValue:
        parts.append(f"Current value (draft): {request.currentValue}")
    else:
        parts.append("Current value: (empty)")

    if request.specContext:
        parts.append(f"Spec context:\n{json.dumps(request.specContext, indent=2)}")

    if request.layerContext:
        parts.append(
            f"Other fields already filled in this layer:\n{json.dumps(request.layerContext, indent=2)}"
        )
    else:
        parts.append("No other fields filled in this layer yet.")

    parts.append(
        f"\nPlease suggest value(s) for `{request.fieldName}` in Layer {request.layerNumber}."
    )
    return "\n\n".join(parts)


def run_completion(request: CompletionRequest) -> AgentCompletionOutput:
    prompt = _build_prompt(request)
    result = completion_assistant.run(prompt)

    if not isinstance(result.content, AgentCompletionOutput):
        raise ValueError(
            f"Agent returned unexpected content type: {type(result.content)}"
        )
    return result.content
