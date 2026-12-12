import unicodedata
import pandas as pd
from pathlib import Path

def normalizar_nombre(nombre):
    nombre = nombre.strip().upper()
    nombre = unicodedata.normalize("NFD", nombre)
    nombre = "".join(
        caracter for caracter in nombre
        if unicodedata.category(caracter) != "Mn"
    )
    return nombre

# Ubicación de los archivos procesados
CARPETA = Path(__file__).resolve().parent.parent / "datasets"

# Cargar los resúmenes una sola vez
pim = pd.read_csv(CARPETA / "resumen_pim_departamento.csv")
devengado = pd.read_csv(CARPETA / "resumen_devengado_departamento.csv")
ejecucion = pd.read_csv(CARPETA / "resumen_ejecucion_departamento.csv")


def consultar_departamento(nombre):
    nombre = normalizar_nombre(nombre)

    resultado = ejecucion[
        ejecucion["departamento"] == nombre
    ]

    if resultado.empty:
        return {
            "error": f"No se encontró el departamento: {nombre}"
        }

    fila = resultado.iloc[0]

    return {
        "departamento": nombre,
        "presupuesto_pim": round(float(fila["presupuesto_pim"]), 2),
        "gasto_devengado": round(float(fila["gasto_devengado"]), 2),
        "porcentaje_ejecucion": round(float(fila["porcentaje_ejecucion"]), 2)
    }

def responder_consulta(nombre):
    datos = consultar_departamento(nombre)

    if "error" in datos:
        return datos["error"]

    return (
        f"En {datos['departamento']}, "
        f"el presupuesto PIM es de S/ {datos['presupuesto_pim']:,.2f}. "
        f"El gasto devengado registrado es de "
        f"S/ {datos['gasto_devengado']:,.2f}, "
        f"con una ejecución provisional del "
        f"{datos['porcentaje_ejecucion']}%."
    )

def departamento_mayor_presupuesto():
    fila = pim.loc[pim["presupuesto_pim"].idxmax()]

    return {
        "departamento": fila["departamento"],
        "presupuesto_pim": float(fila["presupuesto_pim"])
    }


def departamento_menor_ejecucion():
    fila = ejecucion.loc[
        ejecucion["porcentaje_ejecucion"].idxmin()
    ]

    return {
        "departamento": fila["departamento"],
        "porcentaje_ejecucion": float(fila["porcentaje_ejecucion"])
    }


# Pruebas del módulo
if __name__ == "__main__":
    print("CONSULTA DE AMAZONAS")
    print(consultar_departamento("Amazonas"))

    print("\nMAYOR PRESUPUESTO")
    print(departamento_mayor_presupuesto())

    print("\nMENOR EJECUCIÓN")
    print(departamento_menor_ejecucion())

    print("\nPRUEBA CON TILDE")
    print(consultar_departamento("Áncash"))

    print("\nPRUEBA SIN TILDE")
    print(consultar_departamento("Ancash"))

    print("\nRESPUESTA PARA EL USUARIO")
    print(responder_consulta("Amazonas"))

    print("\nPRUEBA DE DEPARTAMENTO INEXISTENTE")
    print(responder_consulta("Atlantis"))
