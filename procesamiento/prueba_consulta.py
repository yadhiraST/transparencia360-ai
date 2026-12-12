
from pathlib import Path
import duckdb

BASE = Path(__file__).resolve().parents[1]
ARCHIVO = BASE / "datasets" / "2026-Gasto-Mensual.csv"

conexion = duckdb.connect()

consulta = """
SELECT
    DEPARTAMENTO_EJECUTORA_NOMBRE AS departamento,
    SUM(MONTO_PIM) AS presupuesto_pim
FROM read_csv_auto(?, sample_size=10000)
WHERE MES_EJE = 0
GROUP BY DEPARTAMENTO_EJECUTORA_NOMBRE
ORDER BY presupuesto_pim DESC
LIMIT 10
"""

resultado = conexion.execute(
    consulta, [str(ARCHIVO)]
).fetchdf()

print("\nTOP 10 DEPARTAMENTOS POR PIM")
print(resultado.to_string(index=False))

salida = BASE / "datasets" / "resumen_pim_departamento.csv"

resultado.to_csv(
    salida,
    index=False,
    encoding="utf-8-sig"
)

print(f"\nArchivo guardado en: {salida}")

conexion.close()
