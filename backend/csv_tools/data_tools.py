
import pandas as pd
from pathlib import Path
from functools import lru_cache

# Directorio de los CSV procesados
DATA_DIR = Path(__file__).resolve().parents[1] / "data" / "processed"

# Lista permitida de datasets.
# Los nombres de archivos se ajustarán a los CSV reales del equipo.
DATASETS = {
    "presupuesto": "presupuesto.csv",
    "contrataciones": "contrataciones.csv",
    "obras": "obras.csv",
}


@lru_cache(maxsize=10)
def load_dataset(dataset: str):
    """Carga un dataset permitido desde la carpeta processed."""

    if dataset not in DATASETS:
        raise ValueError(
            "Dataset no permitido. Usa: presupuesto, contrataciones u obras."
        )

    path = DATA_DIR / DATASETS[dataset]

    if not path.exists():
        raise FileNotFoundError(
            f"No se encontró el archivo {path.name}. "
            "El equipo debe colocar el CSV procesado."
        )

    df = pd.read_csv(path, low_memory=False)
    df.columns = [str(col).strip() for col in df.columns]

    return df


def dataset_summary(dataset: str) -> dict:
    """
    Devuelve información general de un dataset:
    cantidad de registros, columnas y ejemplos.
    """

    df = load_dataset(dataset)

    return {
        "dataset": dataset,
        "archivo": DATASETS[dataset],
        "total_registros": len(df),
        "columnas": df.columns.tolist(),
        "ejemplos": df.head(3).fillna("").to_dict(orient="records"),
    }


def search_records(
    dataset: str,
    search_term: str,
    limit: int = 10
) -> dict:
    """
    Busca coincidencias de texto en las columnas del dataset.

    Args:
        dataset: presupuesto, contrataciones u obras.
        search_term: texto que se desea encontrar.
        limit: máximo de registros a devolver.
    """

    df = load_dataset(dataset)

    if not search_term.strip():
        return {"error": "Debes proporcionar un término de búsqueda."}

    limit = max(1, min(limit, 30))

    text_columns = df.select_dtypes(
        include=["object", "string"]
    ).columns

    if len(text_columns) == 0:
        return {
            "dataset": dataset,
            "resultados": [],
            "total_coincidencias": 0,
        }

    mask = df[text_columns].apply(
        lambda col: col.astype("string").str.contains(
            search_term,
            case=False,
            na=False,
            regex=False
        )
    ).any(axis=1)

    matches = df[mask]

    return {
        "dataset": dataset,
        "archivo": DATASETS[dataset],
        "total_coincidencias": len(matches),
        "resultados": matches.head(limit).fillna("").to_dict(
            orient="records"
        ),
    }


def aggregate_numeric(
    dataset: str,
    numeric_column: str,
    group_by: str = ""
) -> dict:
    """
    Calcula sumas, promedios y máximos de una columna numérica.

    Args:
        dataset: presupuesto, contrataciones u obras.
        numeric_column: columna numérica a analizar.
        group_by: columna opcional para agrupar los resultados.
    """

    df = load_dataset(dataset)

    if numeric_column not in df.columns:
        return {
            "error": "La columna numérica no existe.",
            "columnas_disponibles": df.columns.tolist(),
        }

    numeric = pd.to_numeric(
        df[numeric_column]
        .astype("string")
        .str.replace(",", "", regex=False),
        errors="coerce"
    )

    valid = numeric.dropna()

    if valid.empty:
        return {
            "error": "No hay valores numéricos válidos en esa columna."
        }

    result = {
        "dataset": dataset,
        "archivo": DATASETS[dataset],
        "columna": numeric_column,
        "registros_validos": int(valid.count()),
        "suma": float(valid.sum()),
        "promedio": float(valid.mean()),
        "maximo": float(valid.max()),
        "minimo": float(valid.min()),
    }

    if group_by:
        if group_by not in df.columns:
            return {
                "error": "La columna de agrupación no existe.",
                "columnas_disponibles": df.columns.tolist(),
            }

        grouped = pd.DataFrame({
            "grupo": df[group_by],
            "valor": numeric
        }).dropna(subset=["grupo", "valor"])

        grouped_result = (
            grouped.groupby("grupo")["valor"]
            .sum()
            .sort_values(ascending=False)
            .head(10)
        )

        result["agrupacion"] = group_by
        result["resultados_por_grupo"] = [
            {"grupo": str(name), "total": float(value)}
            for name, value in grouped_result.items()
        ]

    return result
