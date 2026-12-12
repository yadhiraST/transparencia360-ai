
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

from tools.data_tools import (
    dataset_summary,
    search_records,
    aggregate_numeric,
)

# --------------------------------------------------
# 1. CONFIGURACION
# --------------------------------------------------

load_dotenv(Path(__file__).resolve().parent / ".env")

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not API_KEY:
    raise RuntimeError(
        "Falta configurar GEMINI_API_KEY en el archivo .env"
    )

client = genai.Client(api_key=API_KEY)


# --------------------------------------------------
# 2. INSTRUCCIONES DEL AGENTE
# --------------------------------------------------

SYSTEM_INSTRUCTION = """
Eres Transparencia360 AI, un asistente ciudadano especializado
en transparencia gubernamental del Perú.

Tu objetivo es explicar información pública de manera clara,
neutral, comprensible y basada en evidencia.

REGLAS OBLIGATORIAS:

1. Utiliza las herramientas disponibles para consultar los datos.
2. Nunca inventes montos, empresas, obras, fechas o resultados.
3. No afirmes que consultaste información si no utilizaste
   una herramienta.
4. Si un dataset no está disponible, informa al ciudadano.
5. Si una columna no existe, no inventes su contenido.
6. Diferencia entre presupuesto asignado, modificado,
   comprometido, devengado y girado cuando corresponda.
7. No confundas el monto de un contrato con el gasto
   efectivamente ejecutado.
8. Indica siempre el nombre del archivo o fuente utilizada
   cuando la herramienta proporcione esa información.
9. Si faltan datos para responder, explica qué dato necesitas.
10. Si el usuario pregunta por posibles irregularidades,
    presenta únicamente indicadores verificables.
    No acuses a personas o empresas de cometer delitos.

ESTILO DE RESPUESTA:

- Responde en español.
- Usa lenguaje sencillo.
- Presenta cantidades con su unidad monetaria.
- Utiliza listas cuando ayuden a comprender.
- Explica cómo se obtuvo el resultado.
- Reconoce expresamente las limitaciones de los datos.

Si no tienes evidencia suficiente, dilo claramente.
"""


# --------------------------------------------------
# 3. HERRAMIENTAS DEL AGENTE
# --------------------------------------------------

TOOLS = [
    dataset_summary,
    search_records,
    aggregate_numeric,
]


# --------------------------------------------------
# 4. EJECUCION DEL AGENTE
# --------------------------------------------------

def ask_agent(question: str) -> dict:
    """
    Recibe una pregunta ciudadana y devuelve
    una respuesta basada en herramientas de datos.
    """

    if not question or not question.strip():
        raise ValueError("La pregunta no puede estar vacía.")

    if len(question) > 2000:
        raise ValueError("La pregunta supera el límite permitido.")

    response = client.models.generate_content(
        model=MODEL,
        contents=question,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            tools=TOOLS,
            temperature=0.2,
            max_output_tokens=1200,
        ),
    )

    answer = response.text

    if not answer:
        answer = (
            "No pude generar una respuesta. "
            "Intenta formular tu consulta nuevamente."
        )

    return {
        "question": question,
        "answer": answer,
        "model": MODEL,
        "agent": "Transparencia360 AI",
    }


# --------------------------------------------------
# 5. PRUEBA LOCAL
# --------------------------------------------------

if __name__ == "__main__":

    print("====================================")
    print(" TRANSPARENCIA360 AI")
    print(" Agente de transparencia ciudadana")
    print("====================================")

    while True:

        question = input("\nCiudadano: ").strip()

        if question.lower() in ["salir", "exit", "quit"]:
            print("Agente finalizado.")
            break

        try:
            result = ask_agent(question)

            print("\nTransparencia360 AI:")
            print(result["answer"])

        except Exception as error:
            print(f"\nError: {error}")
