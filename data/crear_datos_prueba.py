"""Crea data/presupuesto.duckdb con datos FALSOS para probar el backend.
Jesús lo reemplazará con los datos reales del MEF (mismo esquema).

Uso (desde la raíz del repo):  python data/crear_datos_prueba.py
"""
from pathlib import Path

import duckdb

ruta = Path(__file__).resolve().parent / "presupuesto.duckdb"
ruta.unlink(missing_ok=True)
con = duckdb.connect(str(ruta))
con.execute("""CREATE TABLE presupuesto(
    anio INTEGER, entidad VARCHAR, departamento VARCHAR, provincia VARCHAR,
    distrito VARCHAR, funcion VARCHAR, pia DOUBLE, pim DOUBLE, devengado DOUBLE, girado DOUBLE)""")
filas = [
    (2026, "MUNICIPALIDAD DISTRITAL DE MIRAFLORES", "LIMA", "LIMA", "MIRAFLORES", "EDUCACIÓN", 10e6, 12e6, 9e6, 8.5e6),
    (2026, "MUNICIPALIDAD DISTRITAL DE MIRAFLORES", "LIMA", "LIMA", "MIRAFLORES", "TRANSPORTE", 20e6, 25e6, 10e6, 9e6),
    (2026, "MUNICIPALIDAD DISTRITAL DE SAN ISIDRO", "LIMA", "LIMA", "SAN ISIDRO", "TRANSPORTE", 30e6, 30e6, 28e6, 27e6),
    (2026, "MUNICIPALIDAD DISTRITAL DE BARRANCO", "LIMA", "LIMA", "BARRANCO", "AMBIENTE", 5e6, 6e6, 1e6, 1e6),
    (2025, "MUNICIPALIDAD DISTRITAL DE MIRAFLORES", "LIMA", "LIMA", "MIRAFLORES", "TRANSPORTE", 20e6, 20e6, 18e6, 17e6),
]
con.executemany("INSERT INTO presupuesto VALUES (?,?,?,?,?,?,?,?,?,?)", filas)
con.close()
print("Listo:", ruta)
