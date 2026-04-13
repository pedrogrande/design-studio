from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.responses import JSONResponse

from .agent import run_completion
from .factory import run_task
from .models import (
    CompletionRequest,
    CompletionResponse,
    TaskExecutionRequest,
    TaskExecutionResponse,
)

load_dotenv()

app = FastAPI(
    title="Agent Design AI Service",
    description="AI-assisted field completion for the 9-layer agent design framework",
    version="0.1.0",
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/complete", response_model=CompletionResponse)
def complete(request: CompletionRequest) -> CompletionResponse:
    try:
        output = run_completion(request)
        return CompletionResponse(
            specId=request.specId,
            layerNumber=request.layerNumber,
            suggestions=output.suggestions,
            agentThoughts=output.agentThoughts,
        )
    except Exception as exc:
        return JSONResponse(
            status_code=500,
            content={"error": str(exc)},
        )


@app.post("/execute", response_model=TaskExecutionResponse)
def execute_task(request: TaskExecutionRequest) -> TaskExecutionResponse:
    try:
        return run_task(request)
    except Exception as exc:
        return JSONResponse(
            status_code=500,
            content={"error": str(exc)},
        )
