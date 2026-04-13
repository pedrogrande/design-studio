"""
Agent Factory — instantiates an Agno agent from a task execution request
and records execution steps.
"""

import json
import re

from agno.agent import Agent
from agno.models.ollama import Ollama

from .models import ExecutionStep, TaskExecutionRequest, TaskExecutionResponse


def run_task(request: TaskExecutionRequest) -> TaskExecutionResponse:
    """
    Build an agent from the task spec and execute it.
    Steps are captured from the agent's run messages.
    """
    steps: list[ExecutionStep] = []
    step_counter = 0

    # Build the agent instructions from the task context
    instructions = f"""
You are an AI agent executing a specific task from an approved agent specification.

Task: {request.title}
{f"Description: {request.description}" if request.description else ""}

Execute the task with the provided input. Be specific, thorough, and produce a structured result.
Return a JSON object as your final response with a "summary" field and any relevant output fields.
"""

    # Build the prompt from the input
    if request.input:
        user_message = f"Execute this task with the following input:\n{json.dumps(request.input, indent=2)}"
    else:
        user_message = f"Execute this task: {request.title}"

    agent = Agent(
        name=f"TaskAgent-{request.taskId[:8]}",
        model=Ollama(id="glm-5:cloud"),
        instructions=instructions,
        markdown=False,
    )

    # Run the agent and capture the response
    run_response = agent.run(user_message)

    # Capture the agent response as a step
    step_counter += 1
    response_content = ""
    if run_response and run_response.content:
        response_content = str(run_response.content)

    steps.append(
        ExecutionStep(
            stepNumber=step_counter,
            stepType="agent_response",
            content=response_content,
            metadata={"taskId": request.taskId},
        )
    )

    # Parse result — try to extract JSON from the response
    result: dict = {"summary": response_content}
    try:
        # Try to find a JSON block in the response
        json_match = re.search(r"\{.*\}", response_content, re.DOTALL)
        if json_match:
            parsed = json.loads(json_match.group())
            result = parsed
    except (json.JSONDecodeError, AttributeError):
        pass

    return TaskExecutionResponse(
        taskId=request.taskId,
        result=result,
        steps=steps,
    )
