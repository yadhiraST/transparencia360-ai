
import pandas as pd
from pathlib import Path

CARPETA = Path(__file__).resolve().parent.parent / "datasets"

pim = pd.read_csv(CARPETA / "resumen_pim_departamento.csv")
devengado = pd.read_csv(CARPETA / "resumen_devengado_departamento.csv")
ejecucion = pd.read_csv(CARPETA / "resumen_ejecucion_departamento.csv")

print("VALIDACIÓN DE RESÚMENES - TRANSPARENCIA360 AI")
print("-" * 50)

# 1. Cantidad de departamentos
for nombre, df in [
    ("PIM", pim),
    ("DEVENGADO", devengado),
    ("EJECUCIÓN", ejecucion)
]:
    print(f"{nombre}: {len(df)} departamentos")

# 2. Comprobar duplicados
print("\nDepartamentos duplicados:")
print("PIM:", pim["departamento"].duplicated().sum())
print("DEVENGADO:", devengado["departamento"].duplicated().sum())
print("EJECUCIÓN:", ejecucion["departamento"].duplicated().sum())

# 3. Comprobar coincidencia del porcentaje
calculado = (
    ejecucion["gasto_devengado"]
    / ejecucion["presupuesto_pim"]
    * 100
)

diferencia = (
    calculado - ejecucion["porcentaje_ejecucion"]
).abs().max()

print("\nDiferencia máxima en porcentaje:", diferencia)

# 4. Comprobar departamentos
mismos = (
    set(pim["departamento"])
    == set(devengado["departamento"])
    == set(ejecucion["departamento"])
)

print("¿Los tres archivos tienen los mismos departamentos?:", mismos)

# 5. Resultado final
correcto = (
    len(pim) == 25
    and len(devengado) == 25
    and len(ejecucion) == 25
    and pim["departamento"].duplicated().sum() == 0
    and devengado["departamento"].duplicated().sum() == 0
    and ejecucion["departamento"].duplicated().sum() == 0
    and mismos
    and diferencia < 0.000001
)

print("\nRESULTADO:", "VALIDACIÓN EXITOSA" if correcto else "REVISAR DATOS")
