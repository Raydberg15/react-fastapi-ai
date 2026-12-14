from fastapi import FastAPI
from pydantic import BaseModel, Field


app = FastAPI(
    title="React FastAPI AI",
    description="Backend para la integración con aXet.flows",
    version="0.1.0"
)


class ApiRequest(BaseModel):
    method: str
    action: str
    data: dict = Field(default_factory=dict)


@app.get("/backend/api/health")
async def health():
    return {
        "status": "ok",
        "service": "react-fastapi-ai"
    }


@app.post("/backend/api/")
async def execute(request: ApiRequest):

    if request.method == "demo" and request.action == "hello":
        return {
            "statusCode": 200,
            "data": {
                "message": "Hola desde FastAPI"
            }
        }

    return {
        "statusCode": 400,
        "error": "Acción no reconocida"
    }