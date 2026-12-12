
from pathlib import Path
import duckdb

BASE = Path(__file__).resolve().parents[1]
ARCHIVO = BASE / "datasets" / "2026-Gasto-Mensual.csv"

conexion = duckdb.connect()

# ============================================================
# 1. REGISTROS Y COMBINACIONES DE AMAZONAS POR MES
# ============================================================

consulta = """
SELECT
    MES_EJE,
    COUNT(*) AS registros,
    COUNT(DISTINCT
        CONCAT(
            CAST(SEC_EJEC AS VARCHAR), '-',
            CAST(FUNCION AS VARCHAR), '-',
            CAST(PROGRAMA_PPTO AS VARCHAR), '-',
            CAST(PRODUCTO_PROYECTO AS VARCHAR), '-',
            CAST(ACTIVIDAD_ACCION_OBRA AS VARCHAR), '-',
            CAST(FUENTE_FINANCIAMIENTO AS VARCHAR), '-',
            CAST(ESPECIFICA_DET AS VARCHAR)
        )
    ) AS combinaciones
FROM read_csv_auto(?, sample_size=10000)
WHERE DEPARTAMENTO_EJECUTORA_NOMBRE = 'AMAZONAS'
  AND MES_EJE BETWEEN 1 AND 10
GROUP BY MES_EJE
ORDER BY MES_EJE
"""

resultado = conexion.execute(consulta, [str(ARCHIVO)]).fetchdf()

print("\nREGISTROS Y COMBINACIONES DE AMAZONAS")
print(resultado.to_string(index=False))


# ============================================================
# 2. EJEMPLOS DE COMBINACIONES REPETIDAS
# ============================================================

consulta_repetidos = """
SELECT
    MES_EJE,
    SEC_EJEC,
    SEC_FUNC,
    FUNCION,
    PROGRAMA_PPTO,
    PRODUCTO_PROYECTO,
    ACTIVIDAD_ACCION_OBRA,
    META,
    FINALIDAD,
    FUENTE_FINANCIAMIENTO,
    RUBRO,
    TIPO_RECURSO,
    CATEGORIA_GASTO,
    GENERICA,
    SUBGENERICA,
    SUBGENERICA_DET,
    ESPECIFICA,
    ESPECIFICA_DET,
    COUNT(*) AS veces,
    SUM(MONTO_DEVENGADO) AS total_devengado
FROM read_csv_auto(?, sample_size=10000)
WHERE DEPARTAMENTO_EJECUTORA_NOMBRE = 'AMAZONAS'
  AND MES_EJE = 1
GROUP BY ALL
HAVING COUNT(*) > 1
ORDER BY veces DESC
LIMIT 20
"""

repetidos = conexion.execute(
    consulta_repetidos, [str(ARCHIVO)]
).fetchdf()

print("\nEJEMPLOS DE COMBINACIONES REPETIDAS")
print(repetidos.to_string(index=False))


# ============================================================
# 3. COLUMNAS DEL DATASET
# ============================================================

columnas = conexion.execute(
    """
    DESCRIBE
    SELECT *
    FROM read_csv_auto(?, sample_size=10000)
    """,
    [str(ARCHIVO)]
).fetchdf()

print("\nCOLUMNAS DEL DATASET")
for columna in columnas["column_name"]:
    print(columna)


# ============================================================
# 4. VALIDACIÓN DE MONTOS POR MES
# ============================================================

consulta_montos = """
SELECT
    MES_EJE,
    COUNT(*) AS registros,
    SUM(MONTO_PIM) AS total_pim,
    SUM(MONTO_DEVENGADO) AS total_devengado,
    SUM(MONTO_COMPROMETIDO) AS total_comprometido,
    SUM(MONTO_GIRADO) AS total_girado
FROM read_csv_auto(?, sample_size=10000)
GROUP BY MES_EJE
ORDER BY MES_EJE
"""

montos = conexion.execute(
    consulta_montos, [str(ARCHIVO)]
).fetchdf()

print("\nVALIDACION DE MONTOS POR MES")
print(montos.to_string(index=False))


# ============================================================
# 5. PIM Y DEVENGADO DE AMAZONAS POR MES
# ============================================================

consulta_amazonas = """
SELECT
    MES_EJE,
    SUM(MONTO_PIM) AS pim,
    SUM(MONTO_DEVENGADO) AS devengado
FROM read_csv_auto(?, sample_size=10000)
WHERE DEPARTAMENTO_EJECUTORA_NOMBRE = 'AMAZONAS'
GROUP BY MES_EJE
ORDER BY MES_EJE
"""

amazonas = conexion.execute(
    consulta_amazonas, [str(ARCHIVO)]
).fetchdf()

print("\nPIM Y DEVENGADO DE AMAZONAS POR MES")
print(amazonas.to_string(index=False))


# ============================================================
# 6. VALIDACIÓN DEL PIM DE AMAZONAS
# ============================================================

consulta_validacion_pim = """
SELECT
    COUNT(*) AS registros,
    COUNT(DISTINCT SEC_EJEC) AS ejecutoras,
    SUM(MONTO_PIM) AS total_pim,
    SUM(MONTO_DEVENGADO) AS total_devengado
FROM read_csv_auto(?, sample_size=10000)
WHERE DEPARTAMENTO_EJECUTORA_NOMBRE = 'AMAZONAS'
  AND MES_EJE = 0
"""

validacion = conexion.execute(
    consulta_validacion_pim, [str(ARCHIVO)]
).fetchdf()

print("\nVALIDACION DEL PIM DE AMAZONAS")
print(validacion.to_string(index=False))


# ============================================================
# 7. PERIODOS DISPONIBLES
# ============================================================

consulta_periodos = """
SELECT
    ANO_EJE,
    MIN(MES_EJE) AS primer_mes,
    MAX(MES_EJE) AS ultimo_mes,
    COUNT(DISTINCT MES_EJE) AS cantidad_periodos
FROM read_csv_auto(?, sample_size=10000)
GROUP BY ANO_EJE
ORDER BY ANO_EJE
"""

periodos = conexion.execute(
    consulta_periodos, [str(ARCHIVO)]
).fetchdf()

print("\nPERIODOS DISPONIBLES")
print(periodos.to_string(index=False))


# ============================================================
# 8. EVOLUCIÓN DEL DEVENGADO
# ============================================================

consulta_evolucion = """
SELECT
    MES_EJE,
    SEC_EJEC,
    EJECUTORA_NOMBRE,
    FUNCION_NOMBRE,
    PRODUCTO_PROYECTO_NOMBRE,
    SUM(MONTO_DEVENGADO) AS devengado
FROM read_csv_auto(?, sample_size=10000)
WHERE DEPARTAMENTO_EJECUTORA_NOMBRE = 'AMAZONAS'
  AND MES_EJE BETWEEN 1 AND 10
GROUP BY
    MES_EJE,
    SEC_EJEC,
    EJECUTORA_NOMBRE,
    FUNCION_NOMBRE,
    PRODUCTO_PROYECTO_NOMBRE
ORDER BY
    SEC_EJEC,
    FUNCION_NOMBRE,
    PRODUCTO_PROYECTO_NOMBRE,
    MES_EJE
LIMIT 30
"""

evolucion = conexion.execute(
    consulta_evolucion, [str(ARCHIVO)]
).fetchdf()

print("\nEVOLUCION DEL DEVENGADO")
print(evolucion.to_string(index=False))


# ============================================================
# 9. INDICADOR PROVISIONAL DE AMAZONAS
# ============================================================

consulta_indicador = """
SELECT
    SUM(CASE
        WHEN MES_EJE = 0 THEN MONTO_PIM
        ELSE 0
    END) AS presupuesto_pim,

    SUM(CASE
        WHEN MES_EJE BETWEEN 1 AND 10 THEN MONTO_DEVENGADO
        ELSE 0
    END) AS devengado_periodos,

    SUM(CASE
        WHEN MES_EJE BETWEEN 1 AND 10 THEN MONTO_DEVENGADO
        ELSE 0
    END) * 100.0
    /
    NULLIF(SUM(CASE
        WHEN MES_EJE = 0 THEN MONTO_PIM
        ELSE 0
    END), 0) AS porcentaje_provisional

FROM read_csv_auto(?, sample_size=10000)
WHERE DEPARTAMENTO_EJECUTORA_NOMBRE = 'AMAZONAS'
"""

indicador = conexion.execute(
    consulta_indicador, [str(ARCHIVO)]
).fetchdf()

print("\nINDICADOR PROVISIONAL DE AMAZONAS")
print(indicador.to_string(index=False))


# ============================================================
# 10. TOP 10 DEPARTAMENTOS POR PRESUPUESTO PIM
# ============================================================

consulta_top = """
SELECT
    DEPARTAMENTO_EJECUTORA_NOMBRE AS departamento,
    SUM(MONTO_PIM) AS presupuesto_pim
FROM read_csv_auto(?, sample_size=10000)
WHERE MES_EJE = 0
GROUP BY DEPARTAMENTO_EJECUTORA_NOMBRE
ORDER BY presupuesto_pim DESC
LIMIT 10
"""

top_departamentos = conexion.execute(
    consulta_top, [str(ARCHIVO)]
).fetchdf()

print("\nTOP 10 DEPARTAMENTOS POR PIM")
print(top_departamentos.to_string(index=False))

salida = BASE / "datasets" / "resumen_pim_departamento.csv"

top_departamentos.to_csv(
    salida,
    index=False,
    encoding="utf-8-sig"
)

print(f"\nArchivo guardado en: {salida}")

conexion.close()
