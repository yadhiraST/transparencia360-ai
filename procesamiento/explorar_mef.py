
from pathlib import Path
import duckdb

# Ubicación del proyecto
PROYECTO = Path(__file__).resolve().parent.parent

# Archivo que vamos a analizar
ARCHIVO = PROYECTO / "datasets" / "2026-Gasto-Mensual.csv"

def main():
    print("====================================")
    print(" EXPLORADOR DE DATOS MEF - SAYJTech")
    print("====================================")

    # Comprobar que existe el archivo
    if not ARCHIVO.exists():
        print(f"No se encontró el archivo: {ARCHIVO}")
        return

    print(f"\nArchivo: {ARCHIVO.name}")
    print(f"Tamaño: {ARCHIVO.stat().st_size / (1024**3):.2f} GB")

    # Conectar con DuckDB
    conexion = duckdb.connect()

    try:
        # Examinar las columnas sin cargar todo el CSV en Pandas
        print("\n1. COLUMNAS DEL ARCHIVO")
        columnas = conexion.execute(
            """
            DESCRIBE
            SELECT *
            FROM read_csv_auto(?, sample_size=10000)
            """,
            [str(ARCHIVO)]
        ).fetchall()

        for columna in columnas:
            print(f"- {columna[0]} ({columna[1]})")

        # Mostrar solamente 10 registros de ejemplo
        print("\n2. PRIMEROS 10 REGISTROS")

        registros = conexion.execute(
            """
            SELECT *
            FROM read_csv_auto(?, sample_size=10000)
            LIMIT 10
            """,
            [str(ARCHIVO)]
        ).fetchdf()
        print(registros.to_string(index=False))

        # 3. Resumen por nivel de gobierno y mes
        print("\n3. REGISTROS POR NIVEL DE GOBIERNO Y MES")

        resumen = conexion.execute(
            """
            SELECT
                NIVEL_GOBIERNO,
                NIVEL_GOBIERNO_NOMBRE,
                MES_EJE,
                COUNT(*) AS CANTIDAD_REGISTROS
            FROM read_csv_auto(?, sample_size=10000)
            GROUP BY
                NIVEL_GOBIERNO,
                NIVEL_GOBIERNO_NOMBRE,
                MES_EJE
            ORDER BY
                NIVEL_GOBIERNO,
                MES_EJE
            """,
            [str(ARCHIVO)]
        ).fetchdf()
        print(resumen.to_string(index=False))

        # 4. Examinar el diccionario del MEF
        DICCIONARIO = PROYECTO / "datasets" / "Gastos_Diccionario.csv"

        print("\n4. DICCIONARIO DE GASTOS DEL MEF")

        if DICCIONARIO.exists():
            diccionario = conexion.execute(
                """
                SELECT *
                FROM read_csv_auto(?, sample_size=10000)
                LIMIT 30
                """,
                [str(DICCIONARIO)]
            ).fetchdf()

            print(diccionario.to_string(index=False))
        else:
            print("No se encontró el archivo del diccionario.")

        print("\nExploración inicial terminada.")

    except Exception as error:
        print("\nOcurrió un error al leer el archivo:")
        print(error)

    finally:
        conexion.close()


if __name__ == "__main__":
    main()
