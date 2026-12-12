"""Acceso a DuckDB (solo lectura).

CONTRATO CON JESÚS (data/prepare_data.py):
la base data/presupuesto.duckdb debe tener una tabla `presupuesto` con estas columnas:

    anio          INTEGER   -- año de ejecución (ej. 2026)
    entidad       VARCHAR   -- nombre de la entidad ejecutora (ej. "MUNICIPALIDAD DISTRITAL DE MIRAFLORES")
    departamento  VARCHAR
    provincia     VARCHAR
    distrito      VARCHAR
    funcion       VARCHAR   -- sector/función del gasto (Educación, Transporte...)
    pia           DOUBLE    -- presupuesto inicial
    pim           DOUBLE    -- presupuesto modificado (el "presupuesto" real)
    devengado     DOUBLE
    girado        DOUBLE

Si el CSV del MEF trae otros nombres, Jesús los renombra en prepare_data.py,
no aquí. Así el backend no cambia.
"""
import os
from pathlib import Path

import duckdb

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = Path(os.getenv("DUCKDB_PATH", ROOT / "data" / "presupuesto.duckdb"))
TABLE = "presupuesto"
REQUIRED_COLUMNS = {
    "anio", "entidad", "departamento", "provincia", "distrito",
    "funcion", "pia", "pim", "devengado", "girado",
}


def _connect() -> duckdb.DuckDBPyConnection:
    # Una conexión por consulta: evita problemas de hilos con FastAPI.
    return duckdb.connect(str(DB_PATH), read_only=True)


def query(sql: str, params: list | None = None) -> list[dict]:
    """Ejecuta SQL parametrizado (usar siempre '?', nunca f-strings con datos del usuario)."""
    con = _connect()
    try:
        cur = con.execute(sql, params or [])
        cols = [d[0] for d in cur.description]
        return [dict(zip(cols, row)) for row in cur.fetchall()]
    finally:
        con.close()


def check_schema() -> dict:
    """Verifica que la base exista y tenga las columnas esperadas."""
    if not DB_PATH.exists():
        return {"ok": False, "error": f"No existe la base de datos en {DB_PATH}"}
    try:
        cols = {r["column_name"] for r in query(f"DESCRIBE {TABLE}")}
    except Exception as e:  # tabla inexistente, archivo corrupto, etc.
        return {"ok": False, "error": str(e)}
    faltan = REQUIRED_COLUMNS - cols
    if faltan:
        return {"ok": False, "error": f"Faltan columnas: {sorted(faltan)}"}
    n = query(f"SELECT COUNT(*) AS n FROM {TABLE}")[0]["n"]
    return {"ok": True, "filas": n}


def ultimo_anio() -> int:
    return query(f"SELECT MAX(anio) AS a FROM {TABLE}")[0]["a"]
