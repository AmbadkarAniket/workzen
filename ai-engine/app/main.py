import os
from secrets import compare_digest
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.provider import ProviderError
from app.workflows import WorkflowRequest, workflow

app = FastAPI(title="JobLaunch AI Engine")


class HealthResponse(BaseModel):
    status: str
    service: str


@app.get("/health")
def health() -> HealthResponse:
    """Report that the AI service can receive HTTP requests."""
    return HealthResponse(status="ok", service="ai-engine")


@app.exception_handler(RequestValidationError)
async def validation_error(_request: Request, _error: RequestValidationError):
    """Avoid echoing private resume or profile fields in validation errors."""
    return JSONResponse({"detail": "INVALID_WORKFLOW_INPUT"}, status_code=422)


def authorize_worker(authorization: Annotated[str, Header()] = ""):
    token = os.getenv("AI_SERVICE_TOKEN", "")
    if len(token) < 32 or not compare_digest(authorization.encode(), f"Bearer {token}".encode()):
        raise HTTPException(401, detail="UNAUTHORIZED")


@app.post("/internal/workflows/run", dependencies=[Depends(authorize_worker)])
async def run_workflow(body: WorkflowRequest) -> dict:
    try:
        state = await workflow.ainvoke({"request": body})
    except ProviderError as error:
        raise HTTPException(error.status, detail=error.code) from error
    return state["result"]
