
from pathlib import Path
import duckdb

# Rutas del proyecto
BASE = Path(__file__).resolve().parents[1]
ARCHIVO = BASE / "datasets" / "2026-Gasto-Mensual.csv"
CARPETA_SALIDA = BASE / "datasets"

if not ARCHIVO.exists():
    raise FileNotFoundError(f"No se encontró el archivo: {ARCHIVO}")

print("Iniciando procesamiento de datos del MEF...")
print("Leyendo archivo original. Esto puede tardar unos minutos.")

conexion = duckdb.connect()

# Una sola lectura del archivo original:
# MES_EJE = 0: presupuesto PIM
# MES_EJE = 1 a 10: montos devengados de cada periodo
consulta = """
SELECT
    DEPARTAMENTO_EJECUTORA_NOMBRE AS departamento,

    SUM(
        CASE
            WHEN MES_EJE = 0 THEN MONTO_PIM
            ELSE 0
        END
    ) AS presupuesto_pim,

    SUM(
        CASE
            WHEN MES_EJE BETWEEN 1 AND 10 THEN MONTO_DEVENGADO
            ELSE 0
        END
    ) AS gasto_devengado

FROM read_csv_auto(?, sample_size=10000)

GROUP BY DEPARTAMENTO_EJECUTORA_NOMBRE
ORDER BY departamento
"""

resultado = conexion.execute(
    consulta,
    [str(ARCHIVO)]
).fetchdf()

# Resumen 1: presupuesto PIM
resumen_pim = resultado[
    ["departamento", "presupuesto_pim"]
]

resumen_pim.to_csv(
    CARPETA_SALIDA / "resumen_pim_departamento.csv",
    index=False,
    encoding="utf-8-sig"
)

# Resumen 2: gasto devengado
resumen_devengado = resultado[
    ["departamento", "gasto_devengado"]
]

resumen_devengado.to_csv(
    CARPETA_SALIDA / "resumen_devengado_departamento.csv",
    index=False,
    encoding="utf-8-sig"
)

# Resumen 3: porcentaje de ejecución
resumen_ejecucion = resultado.copy()

resumen_ejecucion["porcentaje_ejecucion"] = (
    resumen_ejecucion["gasto_devengado"]
    / resumen_ejecucion["presupuesto_pim"]
    * 100
)

resumen_ejecucion.loc[
    resumen_ejecucion["presupuesto_pim"] <= 0,
    "porcentaje_ejecucion"
] = None

resumen_ejecucion.to_csv(
    CARPETA_SALIDA / "resumen_ejecucion_departamento.csv",
    index=False,
    encoding="utf-8-sig"
)

conexion.close()

print("\n¡Procesamiento terminado!")
print(f"Departamentos procesados: {len(resultado)}")

print("\nArchivos generados:")
print("- resumen_pim_departamento.csv")
print("- resumen_devengado_departamento.csv")
print("- resumen_ejecucion_departamento.csv")
