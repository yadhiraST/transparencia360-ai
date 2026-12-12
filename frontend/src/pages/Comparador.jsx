
import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts'
import { ArrowLeftRight, Database } from 'lucide-react'
import { getResumenDepartamentos } from '../services/api'
import './Comparador.css'

const fmt = n => {
  if (n == null || !Number.isFinite(Number(n))) {
    return 'No disponible'
  }

  return 'S/ ' + (Number(n) / 1e6).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' M'
}

const pct = n =>
  n == null ? 'No disponible' : `${Number(n).toFixed(2)}%`

export default function Comparador() {
  const [departamentos, setDepartamentos] = useState([])
  const [entidadA, setEntidadA] = useState('LIMA')
  const [entidadB, setEntidadB] = useState('AMAZONAS')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let activo = true

    async function cargarDatos() {
      try {
        const respuesta = await getResumenDepartamentos()

        if (!Array.isArray(respuesta.datos) ||
            respuesta.datos.length < 2) {
          throw new Error('Datos insuficientes')
        }

        if (!activo) return

        const lista = respuesta.datos
        setDepartamentos(lista)

        const inicialA = lista.find(
          d => d.departamento === 'LIMA'
        ) || lista[0]

        const inicialB = lista.find(
          d => d.departamento === 'AMAZONAS' &&
               d.departamento !== inicialA.departamento
        ) || lista.find(
          d => d.departamento !== inicialA.departamento
        )

        setEntidadA(inicialA.departamento)
        setEntidadB(inicialB.departamento)

      } catch (err) {
        console.error('Error del comparador:', err)

        if (activo) {
          setError(
            'No se pudieron cargar los datos presupuestales. Verifica el backend.'
          )
        }
      } finally {
        if (activo) setLoading(false)
      }
    }

    cargarDatos()

    return () => { activo = false }
  }, [])

  const dataA = departamentos.find(
    d => d.departamento === entidadA
  )

  const dataB = departamentos.find(
    d => d.departamento === entidadB
  )

  const chartData = dataA && dataB ? [
    {
      name: 'PIM',
      a: dataA.pim,
      b: dataB.pim
    },
    {
      name: 'Devengado',
      a: dataA.devengado,
      b: dataB.devengado
    },
    {
      name: 'Sin devengar',
      a: dataA.saldo,
      b: dataB.saldo
    }
  ] : []

  const diferencia = dataA && dataB
    ? Math.abs(dataA.pim - dataB.pim)
    : null

  const mayor = dataA && dataB
    ? dataA.pim > dataB.pim
      ? entidadA
      : entidadB
    : ''

  return (
    <main className="page comparador-page">
      <div className="container">

        <header className="compare-header">
          <div>
            <h1>Comparador de Departamentos</h1>
            <p>
              Compara el presupuesto y ejecución
              del gasto público del Perú.
            </p>
          </div>

          {!loading && !error && (
            <span className="compare-status">
              <Database size={15} />
              Datos MEF procesados
            </span>
          )}
        </header>

        <div className="compare-notice">
          <strong>Nota metodológica:</strong> los datos
          están agrupados por departamento de la entidad
          ejecutora. El porcentaje de ejecución es
          provisional.
        </div>

        {loading ? (
          <div className="card">
            Cargando datos presupuestales...
          </div>
        ) : error ? (
          <div className="compare-error">
            {error}
            <button onClick={() => window.location.reload()}>
              Reintentar
            </button>
          </div>
        ) : dataA && dataB && (
          <>

            <div className="compare-selectors">

              <div className="compare-select-field">
                <label htmlFor="dep-a">
                  Departamento A
                </label>

                <select
                  id="dep-a"
                  value={entidadA}
                  onChange={e => setEntidadA(e.target.value)}
                >
                  {departamentos.map(d => (
                    <option
                      key={d.departamento}
                      value={d.departamento}
                      disabled={d.departamento === entidadB}
                    >
                      {d.departamento}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="compare-swap"
                aria-label="Intercambiar departamentos"
                onClick={() => {
                  setEntidadA(entidadB)
                  setEntidadB(entidadA)
                }}
              >
                <ArrowLeftRight size={20} />
              </button>

              <div className="compare-select-field">
                <label htmlFor="dep-b">
                  Departamento B
                </label>

                <select
                  id="dep-b"
                  value={entidadB}
                  onChange={e => setEntidadB(e.target.value)}
                >
                  {departamentos.map(d => (
                    <option
                      key={d.departamento}
                      value={d.departamento}
                      disabled={d.departamento === entidadA}
                    >
                      {d.departamento}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            <div className="compare-kpis">

              {[dataA, dataB].map((d, i) => (
                <div
                  className="stat-card"
                  key={d.departamento}
                >
                  <div className="stat-label">
                    {d.departamento}
                  </div>

                  <div
                    className="stat-value"
                    style={{
                      color: i === 0 ? '#112344' : '#0f766e'
                    }}
                  >
                    {pct(d.ejecucion_pct)}
                  </div>

                  <div className="stat-sub">
                    Ejecución presupuestal provisional
                  </div>

                  <div className="compare-progress">
                    <div style={{
                      width: `${Math.min(
                        100, Math.max(0, d.ejecucion_pct ?? 0)
                      )}%`,
                      background: i === 0
                        ? '#112344'
                        : '#0f766e'
                    }} />
                  </div>

                  <p>PIM: <strong>{fmt(d.pim)}</strong></p>
                  <p>Devengado: <strong>{fmt(d.devengado)}</strong></p>
                  <p>Sin devengar: <strong>{fmt(d.saldo)}</strong></p>
                </div>
              ))}

            </div>

            <div className="compare-insight">

              <strong>Diferencia presupuestal</strong>

              <h2>{fmt(diferencia)}</h2>

              <p>
                {diferencia === 0
                  ? 'Ambos departamentos tienen el mismo PIM.'
                  : `${mayor} presenta el mayor PIM entre los dos departamentos seleccionados.`}
              </p>

            </div>

            <div className="card compare-chart">

              <h3>Comparativa presupuestal</h3>

              <p>Montos expresados en millones de soles.</p>

              <ResponsiveContainer width="100%" height={340}>
                <BarChart
                  data={chartData}
                  margin={{
                    top: 20,
                    right: 20,
                    left: 15,
                    bottom: 10
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="name" />

                  <YAxis
                    width={90}
                    tick={{ fontSize: 11 }}
                    tickFormatter={v =>
                      `${(v / 1e6).toLocaleString('es-PE')} M`
                    }
                  />

                  <Tooltip formatter={v => fmt(v)} />

                  <Legend />

                  <Bar
                    dataKey="a"
                    name={entidadA}
                    fill="#112344"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="b"
                    name={entidadB}
                    fill="#0f766e"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>
              </ResponsiveContainer>

            </div>

            <div className="card compare-table-card">
              <h3>Detalle de indicadores</h3>

              <div className="compare-table-scroll">
                <table className="compare-table">

                  <thead>
                    <tr>
                      <th>Indicador</th>
                      <th>{entidadA}</th>
                      <th>{entidadB}</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td>Presupuesto PIM</td>
                      <td>{fmt(dataA.pim)}</td>
                      <td>{fmt(dataB.pim)}</td>
                    </tr>

                    <tr>
                      <td>Gasto devengado</td>
                      <td>{fmt(dataA.devengado)}</td>
                      <td>{fmt(dataB.devengado)}</td>
                    </tr>

                    <tr>
                      <td>Sin devengar</td>
                      <td>{fmt(dataA.saldo)}</td>
                      <td>{fmt(dataB.saldo)}</td>
                    </tr>

                    <tr>
                      <td>Ejecución provisional</td>
                      <td>{pct(dataA.ejecucion_pct)}</td>
                      <td>{pct(dataB.ejecucion_pct)}</td>
                    </tr>
                  </tbody>

                </table>
              </div>
            </div>

            <footer className="compare-source">
              Fuente: Ministerio de Economía y Finanzas (MEF).
              Archivo procesado:
              resumen_ejecucion_departamento.csv.
              Información no actualizada en tiempo real.
              Una menor ejecución no implica necesariamente
              una mala gestión.
            </footer>

          </>
        )}

      </div>
    </main>
  )
}
