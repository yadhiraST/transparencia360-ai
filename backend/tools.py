"""Herramientas fijas que el agente (Gemini) puede llamar.

Reglas:
- Los números SIEMPRE salen de DuckDB, nunca del modelo.
- SQL parametrizado. El modelo solo elige herramienta y parámetros, no escribe SQL.
- Cada herramienta devuelve un dict serializable a JSON, con:
    datos   -> los resultados
    grafico -> especificación simple para el frontend (o None)
    fuente  -> de dónde salen los datos
- Si algo falla, devuelve {"error": "..."} en vez de lanzar excepción.

SEBASTIÁN: usa TOOL_SPECS para declarar las funciones a Gemini y
ejecutar_herramienta(nombre, args) para ejecutarlas.
"""
import unicodedata

from database import TABLE, query, ultimo_anio

FUENTE = "Ministerio de Economía y Finanzas (MEF) – Presupuesto y ejecución del gasto – Datos Abiertos del Perú (datosabiertos.gob.pe)"


# ---------- utilidades ----------
def _norm(texto: str) -> str:
    texto = unicodedata.normalize("NFKD", texto or "")
    return "".join(c for c in texto if not unicodedata.combining(c)).lower().strip()


def _anio(anio: int | None) -> int:
    return int(anio) if anio else ultimo_anio()


def _pct(devengado, pim) -> float | None:
    return round(devengado / pim * 100, 1) if pim else None


def _resolver_entidad(nombre: str) -> tuple[str | None, list[str]]:
    """Devuelve (entidad_exacta, candidatas). Si hay una sola coincidencia, la resuelve."""
    palabras = [w for w in _norm(nombre).split() if w]
    if not palabras:
        return None, []
    cond = " AND ".join(["strip_accents(lower(entidad)) LIKE ?"] * len(palabras))
    rows = query(
        f"SELECT DISTINCT entidad FROM {TABLE} WHERE {cond} ORDER BY entidad LIMIT 10",
        [f"%{w}%" for w in palabras],
    )
    nombres = [r["entidad"] for r in rows]
    exactas = [n for n in nombres if _norm(n) == _norm(nombre)]
    if exactas:
        return exactas[0], nombres
    if len(nombres) == 1:
        return nombres[0], nombres
    return None, nombres


def _no_resuelta(nombre: str, candidatas: list[str]) -> dict:
    if candidatas:
        return {"error": f"'{nombre}' es ambiguo. Pregunta al usuario cuál de estas entidades quiere.",
                "candidatas": candidatas}
    return {"error": f"No se encontró ninguna entidad parecida a '{nombre}'. Prueba con buscar_entidad."}


# ---------- herramientas ----------
def buscar_entidad(texto: str, limite: int = 8) -> dict:
    """Busca entidades (municipalidades, etc.) por nombre aproximado."""
    palabras = [w for w in _norm(texto).split() if w]
    if not palabras:
        return {"error": "Texto de búsqueda vacío."}
    cond = " AND ".join(["strip_accents(lower(entidad)) LIKE ?"] * len(palabras))
    rows = query(
        f"SELECT DISTINCT entidad, departamento, provincia, distrito FROM {TABLE} "
        f"WHERE {cond} ORDER BY entidad LIMIT ?",
        [f"%{w}%" for w in palabras] + [min(int(limite), 20)],
    )
    return {"datos": rows, "grafico": None, "fuente": FUENTE}


def ejecucion_entidad(entidad: str, anio: int | None = None) -> dict:
    """Presupuesto (PIM), devengado, girado y % de ejecución de una entidad en un año."""
    exacta, cands = _resolver_entidad(entidad)
    if not exacta:
        return _no_resuelta(entidad, cands)
    anio = _anio(anio)
    r = query(
        f"SELECT SUM(pia) AS pia, SUM(pim) AS pim, SUM(devengado) AS devengado, SUM(girado) AS girado "
        f"FROM {TABLE} WHERE entidad = ? AND anio = ?",
        [exacta, anio],
    )[0]
    if r["pim"] is None:
        return {"error": f"No hay datos de '{exacta}' para {anio}."}
    datos = {
        "entidad": exacta, "anio": anio,
        "pia": r["pia"], "pim": r["pim"],
        "devengado": r["devengado"], "girado": r["girado"],
        "ejecucion_pct": _pct(r["devengado"], r["pim"]),
        "sin_ejecutar": r["pim"] - r["devengado"],
    }
    grafico = {
        "tipo": "barras", "titulo": f"{exacta} – {anio}",
        "x": ["Presupuesto (PIM)", "Devengado", "Girado"],
        "y": [r["pim"], r["devengado"], r["girado"]], "unidad": "S/",
    }
    return {"datos": datos, "grafico": grafico, "fuente": FUENTE}


def ranking_por_funcion(entidad: str, anio: int | None = None, top: int = 5) -> dict:
    """En qué funciones/sectores gasta más una entidad."""
    exacta, cands = _resolver_entidad(entidad)
    if not exacta:
        return _no_resuelta(entidad, cands)
    anio = _anio(anio)
    rows = query(
        f"SELECT funcion, SUM(pim) AS pim, SUM(devengado) AS devengado "
        f"FROM {TABLE} WHERE entidad = ? AND anio = ? GROUP BY funcion "
        f"ORDER BY devengado DESC LIMIT ?",
        [exacta, anio, min(int(top), 15)],
    )
    if not rows:
        return {"error": f"No hay datos de '{exacta}' para {anio}."}
    for r in rows:
        r["ejecucion_pct"] = _pct(r["devengado"], r["pim"])
    grafico = {
        "tipo": "barras", "titulo": f"Gasto por función – {exacta} ({anio})",
        "x": [r["funcion"] for r in rows], "y": [r["devengado"] for r in rows], "unidad": "S/",
    }
    return {"datos": {"entidad": exacta, "anio": anio, "funciones": rows}, "grafico": grafico, "fuente": FUENTE}


def comparar_entidades(entidad_a: str, entidad_b: str, anio: int | None = None) -> dict:
    """Compara presupuesto y ejecución entre dos entidades."""
    a = ejecucion_entidad(entidad_a, anio)
    b = ejecucion_entidad(entidad_b, anio)
    for res in (a, b):
        if "error" in res:
            return res
    da, db = a["datos"], b["datos"]
    grafico = {
        "tipo": "barras_agrupadas", "titulo": f"Comparación {da['anio']}",
        "x": ["Presupuesto (PIM)", "Devengado"],
        "series": [
            {"nombre": da["entidad"], "y": [da["pim"], da["devengado"]]},
            {"nombre": db["entidad"], "y": [db["pim"], db["devengado"]]},
        ],
        "unidad": "S/",
    }
    return {"datos": {"a": da, "b": db}, "grafico": grafico, "fuente": FUENTE}


def entidades_baja_ejecucion(departamento: str | None = None, anio: int | None = None,
                             umbral_pct: float = 50, top: int = 10,
                             pim_minimo: float = 1_000_000) -> dict:
    """Entidades con baja ejecución (mucho presupuesto sin gastar)."""
    anio = _anio(anio)
    where, params = ["anio = ?"], [anio]
    if departamento:
        where.append("strip_accents(lower(departamento)) = ?")
        params.append(_norm(departamento))
    rows = query(
        f"SELECT entidad, departamento, SUM(pim) AS pim, SUM(devengado) AS devengado, "
        f"ROUND(SUM(devengado) / NULLIF(SUM(pim), 0) * 100, 1) AS ejecucion_pct "
        f"FROM {TABLE} WHERE {' AND '.join(where)} "
        f"GROUP BY entidad, departamento "
        f"HAVING SUM(pim) >= ? AND SUM(devengado) / NULLIF(SUM(pim), 0) * 100 < ? "
        f"ORDER BY ejecucion_pct ASC LIMIT ?",
        params + [pim_minimo, umbral_pct, min(int(top), 25)],
    )
    grafico = {
        "tipo": "barras", "titulo": f"Entidades con menos de {umbral_pct}% de ejecución ({anio})",
        "x": [r["entidad"] for r in rows], "y": [r["ejecucion_pct"] for r in rows], "unidad": "%",
    } if rows else None
    return {"datos": {"anio": anio, "umbral_pct": umbral_pct, "entidades": rows}, "grafico": grafico, "fuente": FUENTE}


# ---------- registro y declaración para Gemini ----------
TOOLS = {
    "buscar_entidad": buscar_entidad,
    "ejecucion_entidad": ejecucion_entidad,
    "ranking_por_funcion": ranking_por_funcion,
    "comparar_entidades": comparar_entidades,
    "entidades_baja_ejecucion": entidades_baja_ejecucion,
}

_ENT = {"type": "string", "description": "Nombre (aprox.) de la entidad, ej. 'municipalidad de miraflores'."}
_ANIO = {"type": "integer", "description": "Año. Si no se indica, se usa el más reciente disponible."}

TOOL_SPECS = [
    {"name": "buscar_entidad",
     "description": "Busca entidades públicas por nombre. Úsala si no estás seguro del nombre exacto.",
     "parameters": {"type": "object", "properties": {
         "texto": {"type": "string"}, "limite": {"type": "integer"}}, "required": ["texto"]}},
    {"name": "ejecucion_entidad",
     "description": "Presupuesto (PIM), devengado, girado y % de ejecución de una entidad en un año.",
     "parameters": {"type": "object", "properties": {"entidad": _ENT, "anio": _ANIO}, "required": ["entidad"]}},
    {"name": "ranking_por_funcion",
     "description": "En qué funciones o sectores (educación, transporte...) gasta más una entidad.",
     "parameters": {"type": "object", "properties": {
         "entidad": _ENT, "anio": _ANIO, "top": {"type": "integer"}}, "required": ["entidad"]}},
    {"name": "comparar_entidades",
     "description": "Compara presupuesto y ejecución entre dos entidades.",
     "parameters": {"type": "object", "properties": {
         "entidad_a": _ENT, "entidad_b": _ENT, "anio": _ANIO}, "required": ["entidad_a", "entidad_b"]}},
    {"name": "entidades_baja_ejecucion",
     "description": "Lista entidades que han gastado poco de su presupuesto (baja ejecución).",
     "parameters": {"type": "object", "properties": {
         "departamento": {"type": "string"}, "anio": _ANIO,
         "umbral_pct": {"type": "number", "description": "Muestra entidades por debajo de este % (def. 50)."},
         "top": {"type": "integer"}}}},
]


def ejecutar_herramienta(nombre: str, args: dict | None = None) -> dict:
    """Punto de entrada único para el agente. Nunca lanza excepción."""
    fn = TOOLS.get(nombre)
    if fn is None:
        return {"error": f"Herramienta desconocida: {nombre}"}
    permitidos = fn.__code__.co_varnames[: fn.__code__.co_argcount]
    limpios = {k: v for k, v in (args or {}).items() if k in permitidos}
    try:
        return fn(**limpios)
    except TypeError as e:
        return {"error": f"Parámetros inválidos: {e}"}
    except Exception as e:
        return {"error": f"Error consultando los datos: {e}"}
