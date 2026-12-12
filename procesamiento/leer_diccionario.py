
from pathlib import Path
import duckdb

PROYECTO = Path(__file__).resolve().parent.parent
ARCHIVO = PROYECTO / "datasets" / "Gastos_Diccionario.csv"

if not ARCHIVO.exists():
    print("No se encontró el diccionario.")
else:
    conexion = duckdb.connect()

    diccionario = conexion.execute(
        """
        SELECT *
        FROM read_csv_auto(?)
        ORDER BY VARIABLE
        """,
        [str(ARCHIVO)]
    ).fetchdf()

    print("TOTAL DE VARIABLES:", len(diccionario))
    print("\nDICCIONARIO COMPLETO:\n")
    print(diccionario.to_string(index=False))

    conexion.close()
