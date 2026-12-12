"""PLACEHOLDER para Sebastián. Debe exponer run_agent con este contrato exacto.

Pistas:
- Usa tools.TOOL_SPECS para declarar las funciones a Gemini (function calling).
- Ejecuta cada llamada con tools.ejecutar_herramienta(nombre, args).
- Junta los "grafico" de cada resultado en "graficos".
"""
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))
import tools  # noqa: E402,F401


def run_agent(mensaje: str, historial: list[dict]) -> dict:
    return {"respuesta": "TODO: conectar Gemini", "graficos": [],
            "herramientas_usadas": [], "fuentes": [tools.FUENTE]}
