
from herramientas_agente import (
    consultar_departamento,
    departamento_mayor_presupuesto,
    departamento_menor_presupuesto,
    departamento_mayor_devengado,
    departamento_menor_ejecucion,
    comparar_departamentos,
    listar_top_departamentos
)

print("\n1. CONSULTAR AMAZONAS")
print(consultar_departamento("Amazonas"))

print("\n2. MAYOR PRESUPUESTO")
print(departamento_mayor_presupuesto())

print("\n3. MENOR PRESUPUESTO")
print(departamento_menor_presupuesto())

print("\n4. MAYOR GASTO DEVENGADO")
print(departamento_mayor_devengado())

print("\n5. MENOR EJECUCIÓN")
print(departamento_menor_ejecucion())

print("\n6. COMPARAR LIMA Y AMAZONAS")
print(comparar_departamentos("Lima", "Amazonas"))

print("\n7. TOP 5 POR PRESUPUESTO")
print(listar_top_departamentos("presupuesto", 5))
