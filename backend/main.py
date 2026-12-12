
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from agent import ask_agent

app = FastAPI(
    title="Transparencia360 AI API",
    description="API del agente ciudadano de transparencia pública",
    version="1.0.0",
)

# Durante desarrollo permitimos el frontend local.
# En producción se debe configurar el dominio autorizado.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)


@app.get("/")
def home():
    return {
        "status": "online",
        "project": "Transparencia360 AI",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/chat")
def chat(request: ChatRequest):

    try:
        result = ask_agent(request.question)

        return {
            "success": True,
            "question": result["question"],
            "answer": result["answer"],
            "agent": result["agent"],
            "model": result["model"],
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:
        # El detalle técnico se registra en el servidor,
        # no se expone al ciudadano.
        print(f"Error en el agente: {error}")

        raise HTTPException(
            status_code=500,
            detail="No se pudo procesar la consulta.",
        )
