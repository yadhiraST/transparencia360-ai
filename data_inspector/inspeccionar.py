
import os
import pandas as pd

# CAMBIA ESTA RUTA POR LA DE TU CARPETA
CARPETA = r"C:\Users\USUARIO\Downloads\DatosGobierno"

salida = []

for raiz, carpetas, archivos in os.walk(CARPETA):
    for archivo in archivos:

        ruta = os.path.join(raiz, archivo)
        extension = os.path.splitext(archivo)[1].lower()

        tamano_mb = os.path.getsize(ruta) / (1024 * 1024)

        print(f"\nRevisando: {archivo}")

        try:
            if extension == ".csv":
                df = pd.read_csv(
                    ruta,
                    nrows=5,
                    encoding="utf-8",
                    low_memory=False
                )

            elif extension in [".xlsx", ".xls"]:
                df = pd.read_excel(ruta, nrows=5)

            elif extension == ".parquet":
                df = pd.read_parquet(ruta).head(5)

            else:
                continue

            salida.append({
                "archivo": archivo,
                "tamaño_MB": round(tamano_mb, 2),
                "columnas": list(df.columns),
                "ejemplo": df.head(3).to_dict("records")
            })

            print("Columnas:", list(df.columns))
            print(df.head(3))

        except Exception as e:
            print("Error:", str(e))

with open("inventario.txt", "w", encoding="utf-8") as f:
    for item in salida:
        f.write("\n" + "=" * 60 + "\n")
        f.write(f"ARCHIVO: {item['archivo']}\n")
        f.write(f"TAMAÑO: {item['tamaño_MB']} MB\n")
        f.write(f"COLUMNAS: {item['columnas']}\n")
        f.write(f"EJEMPLOS: {item['ejemplo']}\n")

print("\nInventario terminado: inventario.txt")
