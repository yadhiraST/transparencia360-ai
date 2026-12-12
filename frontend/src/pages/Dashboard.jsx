import { useState, useEffect } from 'react'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { Activity, Target, ChevronDown } from 'lucide-react'
import { getEjecucion, getRankingFunciones } from '../services/api'
import { LoadingSpinner, ErrorState } from '../components/States'
import DemoBanner from '../components/DemoBanner'
import './Dashboard.css'

const COLORS = ['#0f766e', '#0f2044', '#14b8a6', '#1a3260', '#94a3b8', '#e2e8f0']

const ENTIDADES_PRUEBA = [
  "MUNICIPALIDAD DISTRITAL DE MIRAFLORES",
  "MUNICIPALIDAD DISTRITAL DE SAN ISIDRO",
  "MUNICIPALIDAD DISTRITAL DE BARRANCO"
]

const fmt = n => {
  if (!n) return 'S/ 0'
  if (n >= 1e9) return `S/ ${(n / 1e9).toFixed(2)} B`
  if (n >= 1e6) return `S/ ${(n / 1e6).toFixed(1)} M`
  return `S/ ${n.toLocaleString()}`
}

function KpiCard({ label, value, sub, color }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color }}>{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

export default function Dashboard() {
  const [selectedEntity, setSelectedEntity] = useState(ENTIDADES_PRUEBA[0])
  const [ejecucion, setEjecucion] = useState(null)
  const [funciones, setFunciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    async function loadData() {
      setLoading(true); setError(null)
      try {
        const [resEjec, resRank] = await Promise.all([
          getEjecucion(selectedEntity),
          getRankingFunciones(selectedEntity)
        ])
        
        if (resEjec.data && !resEjec.data.error) {
          setEjecucion(resEjec.data)
          setIsDemo(resEjec.isDemo)
        } else {
          setError(resEjec.data?.error || 'Entidad no encontrada')
        }
        
        if (resRank.data && Array.isArray(resRank.data)) {
          setFunciones(resRank.data)
        }
      } catch (err) {
        setError('Error conectando con el backend.')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [selectedEntity])

  return (
    <main className="page dashboard-page">
      <div className="container">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Dashboard Presupuestal</h1>
            <p className="dash-sub">Datos conectados a DuckDB</p>
          </div>
          {isDemo && <span className="demo-badge">DEMO</span>}
        </div>

        {isDemo && <DemoBanner />}

        <div className="selector-row">
          <label className="selector-label">Entidad</label>
          <div className="select-wrap">
            <select
              value={selectedEntity}
              onChange={e => setSelectedEntity(e.target.value)}
              className="muni-select"
            >
              {ENTIDADES_PRUEBA.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown size={16} className="select-icon" />
          </div>
        </div>

        {loading ? <LoadingSpinner text="Consultando base de datos..." /> :
         error ? <ErrorState message={error} /> :
         ejecucion && (
          <>
            <div className="grid-4" style={{ marginBottom: 24 }}>
              <KpiCard label="PIA" value={fmt(ejecucion.pia)} sub="Presupuesto Inicial" color="var(--navy)" />
              <KpiCard label="PIM" value={fmt(ejecucion.pim)} sub="Presupuesto Modificado" color="var(--navy-mid)" />
              <KpiCard label="Devengado" value={fmt(ejecucion.devengado)} sub="Gasto Ejecutado" color="var(--teal)" />
              <KpiCard label="Ejecución" value={`${ejecucion.ejecucion_pct}%`} sub="Sobre el PIM" color={ejecucion.ejecucion_pct >= 75 ? 'var(--success)' : 'var(--warning)'} />
            </div>

            <div className="card" style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: '.85rem', fontWeight: 600 }}>Nivel de Ejecución</span>
                <span style={{ fontWeight: 700, color: 'var(--teal)' }}>{ejecucion.ejecucion_pct}%</span>
              </div>
              <div className="progress-bar" style={{ height: 10 }}>
                <div className="progress-fill" style={{ width: `${ejecucion.ejecucion_pct}%` }} />
              </div>
            </div>

            <div className="dash-charts">
              <div className="card chart-card">
                <div className="section-header">
                  <span className="section-title"><Activity size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Flujo Presupuestal (S/)</span>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={[
                    { name: 'PIA', monto: ejecucion.pia },
                    { name: 'PIM', monto: ejecucion.pim },
                    { name: 'Devengado', monto: ejecucion.devengado },
                    { name: 'Girado', monto: ejecucion.girado }
                  ]} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `S/ ${(v/1e6).toFixed(1)}M`} />
                    <Tooltip formatter={v => fmt(v)} />
                    <Bar dataKey="monto" fill="var(--teal)" radius={[4, 4, 0, 0]} barSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="card chart-card">
                <div className="section-header">
                  <span className="section-title"><Target size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Gasto por Función</span>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={funciones} dataKey="devengado" nameKey="funcion" cx="50%" cy="50%" outerRadius={80} label={({ funcion }) => funcion}>
                      {funciones.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => fmt(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}