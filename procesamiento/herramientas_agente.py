
import pandas as pd
import unicodedata
from pathlib import Path

# --------------------------------------------------
# 1. CARGAR LOS DATOS
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "datasets"

# Este archivo ya contiene:
# departamento, presupuesto_pim, gasto_devengado,
# porcentaje_ejecucion.
datos = pd.read_csv(
    DATA_DIR / "resumen_ejecucion_departamento.csv"
)

# Comprobar que existan las columnas necesarias.
COLUMNAS_REQUERIDAS = {
    "departamento",
    "presupuesto_pim",
    "gasto_devengado",
    "porcentaje_ejecucion"
}

columnas_faltantes = COLUMNAS_REQUERIDAS - set(datos.columns)

if columnas_faltantes:
    raise ValueError(
        f"Faltan columnas en el archivo de ejecución: "
        f"{columnas_faltantes}"
    )


# --------------------------------------------------
# 2. NORMALIZAR NOMBRES
# --------------------------------------------------

def normalizar_nombre(nombre):
    nombre = str(nombre).strip().upper()

    nombre = unicodedata.normalize("NFD", nombre)

    nombre = "".join(
        caracter
        for caracter in nombre
        if unicodedata.category(caracter) != "Mn"
    )

    return nombre


def buscar_departamento(nombre):
    buscado = normalizar_nombre(nombre)

    coincidencias = datos[
        datos["departamento"].apply(normalizar_nombre) == buscado
    ]

    if coincidencias.empty:
        return None

    return coincidencias.iloc[0]


# --------------------------------------------------
# 3. CONSULTAR UN DEPARTAMENTO
# --------------------------------------------------

def consultar_departamento(nombre):
    fila = buscar_departamento(nombre)

    if fila is None:
        return {
            "estado": "no_encontrado",
            "mensaje": f"No se encontró información para {nombre}."
        }

    return {
        "estado": "success",
        "departamento": fila["departamento"],
        "presupuesto_pim": float(fila["presupuesto_pim"]),
        "gasto_devengado": float(fila["gasto_devengado"]),
        "porcentaje_ejecucion_provisional": float(
            fila["porcentaje_ejecucion"]
        ),
        "advertencia": (
            "Porcentaje provisional. La metodología de agregación "
            "debe confirmarse con la metodología oficial del MEF."
        )
    }


# --------------------------------------------------
# 4. DEPARTAMENTO CON MAYOR PRESUPUESTO
# --------------------------------------------------

def departamento_mayor_presupuesto():
    fila = datos.loc[datos["presupuesto_pim"].idxmax()]

    return {
        "departamento": fila["departamento"],
        "presupuesto_pim": float(fila["presupuesto_pim"])
    }


# --------------------------------------------------
# 5. DEPARTAMENTO CON MENOR PRESUPUESTO
# --------------------------------------------------

def departamento_menor_presupuesto():
    fila = datos.loc[datos["presupuesto_pim"].idxmin()]

    return {
        "departamento": fila["departamento"],
        "presupuesto_pim": float(fila["presupuesto_pim"])
    }


# --------------------------------------------------
# 6. DEPARTAMENTO CON MAYOR GASTO DEVENGADO
# --------------------------------------------------

def departamento_mayor_devengado():
    fila = datos.loc[datos["gasto_devengado"].idxmax()]

    return {
        "departamento": fila["departamento"],
        "gasto_devengado": float(fila["gasto_devengado"])
    }


# --------------------------------------------------
# 7. DEPARTAMENTO CON MENOR EJECUCIÓN PROVISIONAL
# --------------------------------------------------

def departamento_menor_ejecucion():
    fila = datos.loc[datos["porcentaje_ejecucion"].idxmin()]

    return {
        "departamento": fila["departamento"],
        "porcentaje_ejecucion_provisional": float(
            fila["porcentaje_ejecucion"]
        ),
        "advertencia": (
            "Porcentaje provisional. La metodología de agregación "
            "debe confirmarse con la metodología oficial del MEF."
        )
    }


# --------------------------------------------------
# 8. COMPARAR DOS DEPARTAMENTOS
# --------------------------------------------------

def comparar_departamentos(departamento_a, departamento_b):
    resultado_a = consultar_departamento(departamento_a)
    resultado_b = consultar_departamento(departamento_b)

    if resultado_a["estado"] != "success":
        return resultado_a

    if resultado_b["estado"] != "success":
        return resultado_b

    return {
        "estado": "success",
        "departamento_1": resultado_a,
        "departamento_2": resultado_b,
        "comparacion": {
            "diferencia_pim": (
                resultado_a["presupuesto_pim"]
                - resultado_b["presupuesto_pim"]
            ),
            "diferencia_devengado": (
                resultado_a["gasto_devengado"]
                - resultado_b["gasto_devengado"]
            )
        }
    }


# --------------------------------------------------
# 9. LISTAR LOS PRINCIPALES DEPARTAMENTOS
# --------------------------------------------------

def listar_top_departamentos(metrica, limite=5):
    columnas = {
        "presupuesto": "presupuesto_pim",
        "pim": "presupuesto_pim",
        "devengado": "gasto_devengado",
        "ejecucion": "porcentaje_ejecucion"
    }

    metrica = normalizar_nombre(metrica).lower()

    if metrica not in columnas:
        return {
            "estado": "error",
            "mensaje": (
                "Indicador no válido. Usa presupuesto, "
                "pim, devengado o ejecucion."
            )
        }

    if (
        not isinstance(limite, int)
        or isinstance(limite, bool)
        or not 1 <= limite <= 25
    ):
        return {
            "estado": "error",
            "mensaje": "El límite debe ser un entero entre 1 y 25."
        }

    columna = columnas[metrica]

    resultado = datos.nlargest(limite, columna)

    return {
        "estado": "success",
        "indicador": metrica,
        "resultados": [
            {
                "departamento": fila["departamento"],
                "valor": float(fila[columna])
            }
            for _, fila in resultado.iterrows()
        ]
    }
