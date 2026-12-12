"""API del backend. Ejecutar desde la carpeta backend/:

    uvicorn main:app --reload --port 8000
"""
import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

import database  # noqa: E402
import tools  # noqa: E402
from agent.agent import run_agent

log = logging.getLogger("transparencia360")

# CONTRATO: run_agent(mensaje: str, historial: list[dict]) -> dict con
#   {"respuesta": str, "graficos": [dict], "herramientas_usadas": [str], "fuentes": [str]}
try:
    from agent.agent import run_agent
except Exception as e:  # el backend sigue funcionando aunque el agente no esté listo
    log.warning("Agente no disponible, usando respuesta temporal: %s", e)

    def run_agent(mensaje: str, historial: list[dict]) -> dict:
        return {
            "respuesta": "El agente aún no está conectado.",
            "graficos": [],
            "herramientas_usadas": [],
            "fuentes": [],
        }


app = FastAPI(title="Transparencia360 AI", version="0.1.0")

origenes = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origenes,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Mensaje(BaseModel):
    rol: str = Field(pattern="^(usuario|asistente)$")
    texto: str


class ChatIn(BaseModel):
    mensaje: str = Field(min_length=1, max_length=1000)
    historial: list[Mensaje] = Field(default_factory=list, max_length=20)


class ChatOut(BaseModel):
    respuesta: str
    graficos: list[dict] = []
    herramientas_usadas: list[str] = []
    fuentes: list[str] = []


@app.get("/")
def home():
    return {
        "status": "online",
        "project": "Transparencia360 AI",
    }


@app.get("/health")
def health():
    return {"estado": "ok", "datos": database.check_schema()}


@app.post("/chat", response_model=ChatOut)
def chat(body: ChatIn):
    # def normal (no async): FastAPI lo corre en un hilo y no bloquea con las llamadas a Gemini.
    try:
        out = run_agent(body.mensaje, [m.model_dump() for m in body.historial])
    except Exception:
        log.exception("Fallo del agente")
        raise HTTPException(500, "No pude procesar tu consulta. Intenta de nuevo.")
    return ChatOut(
        respuesta=out.get("respuesta", ""),
        graficos=out.get("graficos", []),
        herramientas_usadas=out.get("herramientas_usadas", []),
        fuentes=out.get("fuentes", [tools.FUENTE]),
    )


# --- Endpoints directos para el frontend (sin IA): autocompletado, tarjetas, etc. ---
def _o_error(res: dict) -> dict:
    if "error" in res:
        raise HTTPException(404, res)
    return res


@app.get("/api/entidades")
def entidades(q: str = Query(min_length=2)):
    return _o_error(tools.buscar_entidad(q))


@app.get("/api/ejecucion")
def ejecucion(entidad: str, anio: int | None = None):
    return _o_error(tools.ejecucion_entidad(entidad, anio))


@app.get("/api/ranking-funciones")
def ranking(entidad: str, anio: int | None = None, top: int = 5):
    return _o_error(tools.ranking_por_funcion(entidad, anio, top))


@app.get("/api/baja-ejecucion")
def baja_ejecucion(departamento: str | None = None, anio: int | None = None, umbral_pct: float = 50):
    return _o_error(tools.entidades_baja_ejecucion(departamento, anio, umbral_pct))

@app.get("/api/departamentos/resumen")
def resumen_departamentos():
    import csv
    from pathlib import Path

    ruta = (
        Path(__file__).resolve().parent.parent
        / "datasets"
        / "resumen_ejecucion_departamento.csv"
    )

    if not ruta.is_file():
        raise HTTPException(
            status_code=503,
            detail="No se encuentra el CSV de ejecución."
        )

    registros = []

    with ruta.open(
        encoding="utf-8-sig", newline=""
    ) as archivo:

        for fila in csv.DictReader(archivo):
            pim = float(fila["presupuesto_pim"])
            devengado = float(fila["gasto_devengado"])

            registros.append({
                "departamento": fila["departamento"],
                "pim": pim,
                "devengado": devengado,
                "saldo": round(pim - devengado, 2),
                "ejecucion_pct": round(
                    devengado / pim * 100, 2
                ) if pim > 0 else None
            })

    return {
        "datos": registros,
        "total": len(registros),
        "provisional": True,
        "fuente": "MEF - resumen_ejecucion_departamento.csv"
    }