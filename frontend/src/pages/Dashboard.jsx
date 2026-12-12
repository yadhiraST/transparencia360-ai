
import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import {
  Activity, ChevronDown, TrendingUp, Database
} from 'lucide-react'
import { getResumenDepartamentos } from '../services/api'
import { LoadingSpinner, ErrorState } from '../components/States'
import './Dashboard.css'

const fmt = n => {
  if (n == null || !Number.isFinite(Number(n))) {
    return 'No disponible'
  }

  return 'S/ ' + (Number(n) / 1000000).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' M'
}

function KpiCard({ label, value, sub, color }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color }}>
        {value}
      </div>
      <div className="stat-sub">{sub}</div>
    </div>
  )
}

export default function Dashboard() {

  const [departamentos, setDepartamentos] = useState([])
  const [selectedEntity, setSelectedEntity] = useState('LIMA')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let activo = true

    async function loadData() {
      setLoading(true)
      setError(null)

      try {
        const respuesta = await getResumenDepartamentos()

        if (!Array.isArray(respuesta.datos) ||
            respuesta.datos.length === 0) {
          throw new Error('No existen datos disponibles.')
        }

        if (!activo) return

        setDepartamentos(respuesta.datos)

        setSelectedEntity(actual =>
          respuesta.datos.some(d => d.departamento === actual)
            ? actual
            : respuesta.datos[0].departamento
        )

      } catch (err) {
        console.error('Error del Dashboard:', err)

        if (activo) {
          setError(
            'No se pudieron cargar los datos del MEF. ' +
            'Verifica que el backend esté funcionando.'
          )
        }

      } finally {
        if (activo) setLoading(false)
      }
    }

    loadData()

    return () => {
      activo = false
    }
  }, [])

  const ejecucion = departamentos.find(
    d => d.departamento === selectedEntity
  )

  const porcentaje = ejecucion?.ejecucion_pct

  const chartData = ejecucion ? [
    {
      name: 'PIM',
      monto: ejecucion.pim
    },
    {
      name: 'Devengado',
      monto: ejecucion.devengado
    },
    {
      name: 'Sin devengar',
      monto: ejecucion.saldo
    }
  ] : []

  const pieData = ejecucion && ejecucion.saldo >= 0 ? [
    {
      name: 'Devengado',
      value: ejecucion.devengado
    },
    {
      name: 'Sin devengar',
      value: ejecucion.saldo
    }
  ] : []

  const ranking = [...departamentos]
    .sort((a, b) => b.pim - a.pim)
    .slice(0, 5)

  return (
    <main className="page dashboard-page">
      <div className="container">

        <div className="dash-header">
          <div>
            <h1 className="dash-title">
              Dashboard Presupuestal
            </h1>

            <p className="dash-sub">
              Consulta el presupuesto público por departamentos
              del Perú · Ejercicio fiscal 2026
            </p>
          </div>

          {!loading && !error && (
            <span className="data-status">
              <Database size={15} />
              Datos MEF procesados
            </span>
          )}
        </div>

        <div className="methodology-notice">
          <strong>Nota metodológica:</strong> el porcentaje de
          ejecución es provisional. Los datos están agrupados
          por departamento de la entidad ejecutora.
          No representan exclusivamente el presupuesto
          de los gobiernos regionales.
        </div>

        <div className="selector-row">

          <label
            htmlFor="departamento"
            className="selector-label"
          >
            Departamento
          </label>

          <div className="select-wrap">
            <select
              id="departamento"
              value={selectedEntity}
              onChange={e => setSelectedEntity(e.target.value)}
              className="muni-select"
              disabled={loading || !!error}
            >
              {departamentos.map(d => (
                <option
                  key={d.departamento}
                  value={d.departamento}
                >
                  {d.departamento}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="select-icon"
            />
          </div>

          <span className="dash-sub">
            {departamentos.length} registros geográficos
          </span>

        </div>

        {loading ? (
          <LoadingSpinner text="Consultando datos presupuestales..." />

        ) : error ? (
          <ErrorState message={error} />

        ) : ejecucion && (
          <>

            {/* INDICADORES */}

            <div className="dashboard-kpis">

              <KpiCard
                label="PIM"
                value={fmt(ejecucion.pim)}
                sub="Presupuesto modificado"
                color="var(--navy)"
              />

              <KpiCard
                label="Devengado"
                value={fmt(ejecucion.devengado)}
                sub="Gasto reconocido"
                color="var(--teal)"
              />

              <KpiCard
                label="Sin devengar"
                value={fmt(ejecucion.saldo)}
                sub="Diferencia entre PIM y devengado"
                color="var(--navy)"
              />

              <KpiCard
                label="Ejecución provisional"
                value={
                  porcentaje == null
                    ? 'No disponible'
                    : `${porcentaje.toFixed(2)}%`
                }
                sub="Devengado respecto al PIM"
                color="var(--teal)"
              />

            </div>

            {/* PROGRESO PRESUPUESTAL */}

            <div className="card" style={{ marginBottom: 24 }}>

              <div className="execution-header">
                <strong>Nivel de ejecución provisional</strong>

                <strong style={{ color: 'var(--teal)' }}>
                  {porcentaje == null
                    ? 'No disponible'
                    : `${porcentaje.toFixed(2)}%`}
                </strong>
              </div>

              <div className="progress-bar" style={{ height: 10 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, porcentaje ?? 0)
                    )}%`
                  }}
                />
              </div>

              <p className="dash-explanation">
                {porcentaje == null
                  ? 'No es posible calcular la ejecución.'
                  : `Por cada S/ 100 de presupuesto modificado, aproximadamente S/ ${porcentaje.toFixed(2)} corresponden a gasto devengado.`
                }
              </p>

            </div>

            {/* GRÁFICOS */}

            <div className="dash-charts">

              <div className="card chart-card">

                <h3 className="dashboard-chart-title">
                  <Activity size={18} />
                  Presupuesto y ejecución
                </h3>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={chartData}
                    margin={{
                      top: 20,
                      right: 15,
                      left: 15,
                      bottom: 5
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      width={80}
                      tick={{ fontSize: 11 }}
                      tickFormatter={v =>
                        `${(v / 1000000).toLocaleString('es-PE')} M`
                      }
                    />

                    <Tooltip formatter={v => fmt(v)} />

                    <Bar dataKey="monto" radius={[5, 5, 0, 0]}>
                      {chartData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={
                            ['#112344', '#0f766e', '#94a3b8'][i]
                          }
                        />
                      ))}
                    </Bar>

                  </BarChart>
                </ResponsiveContainer>

              </div>

              <div className="card chart-card">

                <h3 className="dashboard-chart-title">
                  <Activity size={18} />
                  Distribución del presupuesto
                </h3>

                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>

                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={3}
                      >
                        <Cell fill="#0f766e" />
                        <Cell fill="#cbd5e1" />
                      </Pie>

                      <Tooltip formatter={v => fmt(v)} />
                      <Legend />

                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p>No disponible para estos datos.</p>
                )}

              </div>

            </div>

            {/* RANKING */}

            <div className="card" style={{ marginTop: 24 }}>

              <h3 className="dashboard-chart-title">
                <TrendingUp size={18} />
                Top 5 departamentos con mayor PIM
              </h3>

              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={ranking}
                  layout="vertical"
                  margin={{
                    top: 10,
                    right: 20,
                    left: 10,
                    bottom: 10
                  }}
                >

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis
                    type="number"
                    tickFormatter={v =>
                      `${(v / 1000000).toLocaleString('es-PE')} M`
                    }
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    dataKey="departamento"
                    type="category"
                    width={100}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip formatter={v => fmt(v)} />

                  <Bar
                    dataKey="pim"
                    name="Presupuesto PIM"
                    fill="#0f766e"
                    radius={[0, 5, 5, 0]}
                  />

                </BarChart>
              </ResponsiveContainer>

            </div>

            {/* FUENTE */}

            <div className="dashboard-source">

              <Database size={18} />

              <div>
                <strong>Fuente de información</strong>

                <p>
                  Ministerio de Economía y Finanzas (MEF).
                  Archivo procesado:
                  resumen_ejecucion_departamento.csv.
                </p>

                <p>
                  Información agregada y no actualizada
                  en tiempo real. Montos expresados en
                  millones de soles.
                </p>

                <a
                  href="https://www.datosabiertos.gob.pe/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Consultar Plataforma Nacional de Datos Abiertos
                </a>
              </div>

            </div>

          </>
        )}

      </div>
    </main>
  )
}
