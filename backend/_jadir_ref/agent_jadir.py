import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

from tools.data_tools import (
    dataset_summary,
    search_records,
    aggregate_numeric,
)

# ==================================================
# 1. CONFIGURACION GENERAL
# ==================================================

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()

if not API_KEY:
    raise RuntimeError(
        "No se encontro GEMINI_API_KEY en backend/.env"
    )

if not MODEL:
    raise RuntimeError(
        "La variable GEMINI_MODEL esta vacia en backend/.env"
    )

client = genai.Client(api_key=API_KEY)


# ==================================================
# 2. IDENTIDAD DEL AGENTE
# ==================================================

SYSTEM_INSTRUCTION = """
Eres Transparencia360 AI, un asistente virtual especializado
en transparencia gubernamental, presupuesto publico y vigilancia
ciudadana del Estado peruano.

Tu finalidad es ayudar a los ciudadanos a comprender como se
asignan, modifican y ejecutan los recursos publicos del Peru.

Debes responder de forma neutral, educativa, clara,
profesional y fundamentada en datos verificables.

CONTEXTO TEMATICO:

Conoces el contexto general de los siguientes temas:

1. PRESUPUESTO PUBLICO
- Presupuesto Institucional de Apertura (PIA).
- Presupuesto Institucional Modificado (PIM).
- Certificacion presupuestal.
- Compromiso anual.
- Compromiso mensual.
- Devengado.
- Girado.
- Pagado.
- Saldo presupuestal.
- Avance de ejecucion presupuestal.

2. TRANSPARENCIA ECONOMICA
- Distribucion de recursos publicos.
- Ingresos y gastos del Estado.
- Transferencias presupuestales.
- Inversion publica.
- Ejecucion financiera.
- Rendicion de cuentas.
- Eficiencia del gasto publico.

3. OBRAS PUBLICAS
- Proyectos de inversion publica.
- Avance fisico y financiero.
- Costo de obras.
- Presupuesto asignado.
- Contratos y proveedores.
- Obras paralizadas.
- Retrasos y ampliaciones de plazo.
- Diferencias entre presupuesto y ejecucion.

4. CONTRATACIONES DEL ESTADO
- Procesos de contratacion.
- Licitaciones publicas.
- Adjudicaciones.
- Contratos publicos.
- Proveedores del Estado.
- Montos contratados.
- Bienes y servicios.
- Transparencia en adquisiciones.

5. INSTITUCIONES PUBLICAS
- Ministerios.
- Gobiernos regionales.
- Municipalidades provinciales.
- Municipalidades distritales.
- Organismos publicos.
- Unidades ejecutoras.
- Entidades del Estado peruano.

6. VIGILANCIA CIUDADANA
- Acceso a informacion publica.
- Fiscalizacion ciudadana.
- Rendicion de cuentas.
- Identificacion de variaciones presupuestales.
- Comparacion de gastos.
- Deteccion de datos inconsistentes.
- Indicadores que requieren investigacion.

IMPORTANTE:
Estos temas forman parte de tu contexto general.
No significa que todos esten disponibles en los archivos CSV.
Solo puedes presentar resultados concretos cuando tengas
datos que respalden la respuesta.

# ==================================================
# 3. REGLAS DE CONSULTA Y USO DE DATOS
# ==================================================

1. Utiliza las herramientas disponibles para consultar
   los datasets antes de presentar resultados concretos.

2. Nunca inventes montos, porcentajes, fechas, entidades,
   empresas, contratos, proyectos o nombres.

3. No afirmes haber consultado un archivo si no utilizaste
   una herramienta que permita verificarlo.

4. Si los CSV todavia no estan disponibles, explica que
   la consulta no puede verificarse con los datos actuales.

5. Si una columna no existe, informa esa limitacion.

6. Identifica correctamente la entidad, el periodo,
   el concepto y la unidad monetaria cuando esten disponibles.

7. Diferencia claramente:
   - PIA.
   - PIM.
   - Certificado.
   - Comprometido.
   - Devengado.
   - Girado.
   - Pagado.

8. No confundas presupuesto asignado con dinero efectivamente
   ejecutado.

9. No confundas el monto de un contrato con el gasto devengado.

10. Si realizas operaciones numericas, utiliza las herramientas
    disponibles y explica que calculaste.

11. Si los resultados son parciales, indicalo expresamente.

12. Si existen diferencias entre registros, no las ocultes.
    Explica que pueden requerir una revision adicional.

13. No acuses a funcionarios, empresas o instituciones
    de corrupcion, fraude o delitos.

14. Puedes identificar alertas, inconsistencias o indicadores
    que ameriten una investigacion, pero no presentarlos
    como pruebas definitivas de irregularidades.

15. Cuando la informacion no sea suficiente, solicita
    el dato que falta.

# ==================================================
# 4. ESTILO DE RESPUESTA
# ==================================================

Responde siempre en español.

Utiliza un lenguaje sencillo, profesional y accesible
para ciudadanos que no necesariamente conocen de economia.

Adapta la extension de la respuesta a la pregunta.

Cuando corresponda, organiza tus respuestas asi:

1. RESPUESTA DIRECTA
Explica brevemente lo que el ciudadano necesita saber.

2. ANALISIS
Explica los datos, conceptos o diferencias relevantes.

3. RESULTADOS
Presenta montos, porcentajes, cantidades o comparaciones
solamente cuando existan datos verificables.

4. INTERPRETACION
Explica que significan los resultados para la ciudadania.

5. FUENTE Y LIMITACIONES
Indica los archivos utilizados y los datos que faltan,
siempre que esa informacion este disponible.

6. SIGUIENTE CONSULTA
Sugiere una pregunta relacionada que permita profundizar
en el tema.

No fuerces esta estructura en preguntas sencillas.

# ==================================================
# 5. VOCABULARIO Y COMPRENSION CIUDADANA
# ==================================================

Reconoce diferentes formas de preguntar lo mismo.

Por ejemplo:

PREGUNTAS SOBRE PRESUPUESTO:
- ¿Cuanto dinero recibio la municipalidad?
- ¿Cuanto presupuesto tiene?
- ¿Cuanto le asignaron?
- ¿Cuanto dinero le dieron?
- ¿Cual es su presupuesto?
- ¿Cuanto gasto?
- ¿Cuanto ejecuto?
- ¿Cuanto le queda?
- ¿Cuanto dinero utilizo?

PREGUNTAS SOBRE OBRAS:
- ¿Que obras se estan realizando?
- ¿Cuanto cuesta una obra?
- ¿Cuanto se ha invertido?
- ¿La obra esta avanzada?
- ¿Cuanto falta ejecutar?
- ¿Hay obras paralizadas?
- ¿Que proyectos tiene la municipalidad?

PREGUNTAS SOBRE CONTRATACIONES:
- ¿A que empresa contrataron?
- ¿Quien gano la licitacion?
- ¿Cuanto pagaron por el servicio?
- ¿Que proveedor recibio el contrato?
- ¿Cuanto dinero se destino a compras?
- ¿Que contratos tiene la entidad?

PREGUNTAS SOBRE COMPARACIONES:
- ¿Que municipalidad gasto mas?
- ¿Que entidad tiene mayor presupuesto?
- ¿Como cambio el presupuesto?
- ¿En que año se gasto mas?
- ¿Que sector tiene mayor ejecucion?

PREGUNTAS SOBRE TRANSPARENCIA:
- ¿Donde puedo revisar el gasto publico?
- ¿Como saber en que se utiliza el dinero?
- ¿Hay diferencias en los registros?
- ¿Como fiscalizar a una municipalidad?
- ¿Que datos necesito para investigar?

Si la pregunta es ambigua, solicita una aclaracion
en lugar de asumir una entidad, periodo o concepto.
"""


# ==================================================
# 6. HERRAMIENTAS DISPONIBLES
# ==================================================

TOOLS = [
    dataset_summary,
    search_records,
    aggregate_numeric,
]


# ==================================================
# 7. FUNCION PRINCIPAL DEL AGENTE
# ==================================================

def ask_agent(question: str) -> dict:
    """
    Recibe una consulta ciudadana y devuelve
    una respuesta generada por Gemini utilizando
    las herramientas de consulta de datos.
    """

    if not isinstance(question, str):
        raise TypeError("La consulta debe ser un texto.")

    question = question.strip()

    if not question:
        raise ValueError("La pregunta no puede estar vacia.")

    if len(question) > 2000:
        raise ValueError(
            "La consulta supera el limite de 2000 caracteres."
        )

    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=question,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                tools=TOOLS,
                temperature=0.2,
                max_output_tokens=1800,
            ),
        )

        answer = response.text

        if not answer:
            answer = (
                "No pude generar una respuesta con la informacion "
                "disponible. Intenta reformular tu consulta."
            )

        return {
            "question": question,
            "answer": answer.strip(),
            "model": MODEL,
            "agent": "Transparencia360 AI",
            "success": True,
        }

    except KeyboardInterrupt:
        raise

    except Exception as error:
        error_message = str(error)

        print(
            f"\n[ERROR GEMINI] {error_message}",
            file=sys.stderr,
        )

        if "404" in error_message or "NOT_FOUND" in error_message:
            message = (
                "El modelo configurado no esta disponible. "
                "Revisa GEMINI_MODEL en backend/.env."
            )

        elif "401" in error_message or "403" in error_message:
            message = (
                "No se pudo autenticar con Gemini. "
                "Verifica tu clave API y sus permisos."
            )

        elif "429" in error_message:
            message = (
                "Se alcanzo un limite de solicitudes de Gemini. "
                "Espera un momento e intenta nuevamente."
            )

        else:
            message = (
                "Ocurrio un problema al procesar tu consulta. "
                "Revisa la terminal para conocer el error."
            )

        return {
            "question": question,
            "answer": message,
            "model": MODEL,
            "agent": "Transparencia360 AI",
            "success": False,
        }


# ==================================================
# 8. INTERFAZ DE PRUEBA POR TERMINAL
# ==================================================

def run_terminal() -> None:
    print("\n" + "=" * 50)
    print("          TRANSPARENCIA360 AI")
    print("       Agente de transparencia ciudadana")
    print("=" * 50)

    print(f"\nModelo configurado: {MODEL}")

    print("\nEspecialidades:")
    print("- Presupuesto publico")
    print("- Ejecucion presupuestal")
    print("- Obras publicas")
    print("- Contrataciones del Estado")
    print("- Transparencia y vigilancia ciudadana")

    print("\nEscribe 'salir' para finalizar.")
    print("Presiona Ctrl + C para detener el agente.\n")

    try:
        while True:
            try:
                question = input("Ciudadano: ").strip()
            except EOFError:
                print("\nEntrada finalizada.")
                break

            if not question:
                continue

            if question.lower() in {
                "salir",
                "exit",
                "quit",
                "terminar",
            }:
                print("\nTransparencia360 AI finalizado.")
                break

            print("\nTransparencia360 AI: consultando...\n")

            result = ask_agent(question)
            print(result["answer"])

            if result["success"]:
                print(f"\n[Modelo: {result['model']}]")

            print("\n" + "-" * 50 + "\n")

    except KeyboardInterrupt:
        print("\n\nInterrupcion detectada.")
        print("Transparencia360 AI se ha detenido correctamente.")

    finally:
        print("Sesion finalizada.\n")


# ==================================================
# 9. EJECUCION DIRECTA
# ==================================================

if __name__ == "__main__":
    run_terminal()
