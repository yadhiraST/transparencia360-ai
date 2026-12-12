"""Agente Transparencia360: prompt de Jadir + herramientas de datos.

Contrato con main.py:
    run_agent(mensaje, historial) -> {respuesta, graficos, herramientas_usadas, fuentes}

Gemini decide qué herramienta usar y redacta la respuesta; las cifras salen
SIEMPRE de las herramientas (base DuckDB de ejecución presupuestal y, si existen,
los CSV de Jadir para contrataciones/obras).
"""
import functools
import json
import os
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))
import tools  # noqa: E402

from google import genai  # noqa: E402
from google.genai import types  # noqa: E402

from agent.prompts import SYSTEM_INSTRUCTION  # noqa: E402

try:  # herramientas CSV de Jadir (opcionales)
    from csv_tools.data_tools import aggregate_numeric, dataset_summary, search_records
    HAY_CSV = True
except Exception:  # noqa: BLE001
    HAY_CSV = False

MODEL = (os.getenv("GEMINI_MODEL") or "gemini-3.5-flash-lite").strip()

EXTRA = """

HERRAMIENTAS DISPONIBLES Y CUÁNDO USARLAS:
- Para presupuesto y ejecución del gasto de una entidad (PIA, PIM, devengado, girado,
  % de ejecución), comparaciones entre entidades, gasto por función y entidades con baja
  ejecución, usa las herramientas: buscar_entidad, ejecucion_entidad, ranking_por_funcion,
  comparar_entidades y entidades_baja_ejecucion. Dan cifras exactas y un gráfico.
- Si el nombre de la entidad es ambiguo, la herramienta devuelve 'candidatas': muéstralas
  y pregunta cuál desea el ciudadano.
- Si no se indica el año, se usa el más reciente disponible: menciónalo.
- Para contrataciones u obras usa dataset_summary, search_records y aggregate_numeric
  (si no devuelven datos, dilo con honestidad).
- % de ejecución = devengado / PIM.
- Respuestas claras y no demasiado largas. Cierra mencionando la fuente de los datos.
"""
SYSTEM = SYSTEM_INSTRUCTION + EXTRA

_client = None


def _cliente():
    global _client
    if _client is None:
        key = os.getenv("GEMINI_API_KEY")
        if not key:
            raise RuntimeError("Falta GEMINI_API_KEY en el .env")
        _client = genai.Client(api_key=key)
    return _client


# ---- Herramientas de ejecución presupuestal (firmas simples para Gemini) ----
def buscar_entidad(texto: str) -> dict:
    """Busca entidades públicas (municipalidades, ministerios, etc.) por nombre aproximado."""
    return tools.buscar_entidad(texto)


def ejecucion_entidad(entidad: str, anio: int = 0) -> dict:
    """Presupuesto (PIM), devengado, girado y porcentaje de ejecución de una entidad en un año (anio=0 usa el más reciente)."""
    return tools.ejecucion_entidad(entidad, anio or None)


def ranking_por_funcion(entidad: str, anio: int = 0, top: int = 5) -> dict:
    """En qué funciones o sectores (educación, transporte...) gasta más una entidad."""
    return tools.ranking_por_funcion(entidad, anio or None, top)


def comparar_entidades(entidad_a: str, entidad_b: str, anio: int = 0) -> dict:
    """Compara presupuesto y ejecución entre dos entidades en un mismo año."""
    return tools.comparar_entidades(entidad_a, entidad_b, anio or None)


def entidades_baja_ejecucion(departamento: str = "", anio: int = 0,
                             umbral_pct: float = 50.0, top: int = 10) -> dict:
    """Lista entidades que han gastado poco de su presupuesto (ejecución menor al umbral en %)."""
    return tools.entidades_baja_ejecucion(departamento or None, anio or None, umbral_pct, top)


class _Registro:
    """Guarda qué herramientas se usaron y qué gráficos/fuentes devolvieron."""

    def __init__(self):
        self.usadas, self.graficos, self.fuentes = [], [], []

    def anotar(self, nombre: str, res):
        self.usadas.append(nombre)
        if isinstance(res, dict):
            if res.get("grafico"):
                self.graficos.append(res["grafico"])
            f = res.get("fuente") or (f"Archivo CSV: {res['archivo']}" if res.get("archivo") else None)
            if f and f not in self.fuentes:
                self.fuentes.append(f)


def _seguro(obj):
    return json.loads(json.dumps(obj, default=lambda o: float(o) if hasattr(o, "__float__") else str(o)))


def _envolver(fn, reg: _Registro):
    @functools.wraps(fn)
    def inner(*args, **kwargs):
        try:
            res = fn(*args, **kwargs)
        except Exception as e:  # noqa: BLE001
            res = {"error": f"No se pudo consultar los datos: {e}"}
        reg.anotar(fn.__name__, res)
        return _seguro(res)
    return inner


def _herramientas(reg: _Registro) -> list:
    base = []
    # La base DuckDB solo se usa si USAR_DUCKDB=1 (hoy es de prueba: dejar en 0).
    if os.getenv("USAR_DUCKDB", "0") == "1":
        base += [buscar_entidad, ejecucion_entidad, ranking_por_funcion,
                 comparar_entidades, entidades_baja_ejecucion]
    if HAY_CSV:
        base += [dataset_summary, search_records, aggregate_numeric]
    return [_envolver(f, reg) for f in base]


def _contenido_previo(historial: list[dict]) -> list[types.Content]:
    return [
        types.Content(role="user" if m.get("rol") == "usuario" else "model",
                      parts=[types.Part(text=m.get("texto", ""))])
        for m in historial[-10:]
    ]


def _mensaje_error(e: Exception) -> str:
    s = str(e)
    if "404" in s or "NOT_FOUND" in s:
        return "El modelo de Gemini configurado no está disponible. Revisa GEMINI_MODEL."
    if "401" in s or "403" in s or "API key" in s:
        return "No se pudo autenticar con Gemini. Revisa GEMINI_API_KEY."
    if "429" in s:
        return "Se alcanzó el límite de solicitudes de Gemini. Espera un momento e intenta de nuevo."
    return "Ocurrió un problema al procesar tu consulta. Intenta de nuevo."


def run_agent(mensaje: str, historial: list[dict]) -> dict:
    reg = _Registro()
    try:
        resp = _cliente().models.generate_content(
            model=MODEL,
            contents=_contenido_previo(historial) + [types.Content(role="user", parts=[types.Part(text=mensaje)])],
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM,
                tools=_herramientas(reg),  # Gemini las ejecuta solo (function calling automático)
                temperature=0.2,
                max_output_tokens=1800,
            ),
        )
        texto = (resp.text or "").strip() or "No pude generar una respuesta con la información disponible. Intenta reformular tu consulta."
    except Exception as e:  # noqa: BLE001
        print(f"[ERROR GEMINI] {e}", file=sys.stderr)
        return {"respuesta": _mensaje_error(e), "graficos": [], "herramientas_usadas": [], "fuentes": []}
    return {"respuesta": texto, "graficos": reg.graficos,
            "herramientas_usadas": reg.usadas, "fuentes": reg.fuentes}