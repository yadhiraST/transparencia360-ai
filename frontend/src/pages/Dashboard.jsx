import { useState, useEffect, useCallback } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { TrendingUp, Wallet, Target, Activity, ChevronDown } from 'lucide-react'
import { getMunicipalidades, getPresupuesto } from '../services/api'
import { LoadingSpinner, ErrorState } from '../components/States'
import DemoBanner from '../components/DemoBanner'
import './Dashboard.css'

const COLORS = ['#0d9488', '#0f2044', '#14b8a6', '#1a3260', '#94a3b8', '#e2e8f0']

const fmt = n => {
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

function EjecucionBar({ value }) {
  const color = value >= 75 ? 'var(--success)' : value >= 50 ? 'var(--warning)' : 'var(--danger)'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: '.82rem', color: 'var(--gray-600)' }}>Ejecución presupuestal</span>
        <span style={{ fontSize: '.9rem', fontWeight: 700, color }}>{value}%</span>
      </div>
      <div className="progress-bar" style={{ height: 10 }}>
        <div className="progress-fill" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 8, padding: '10px 14px', fontSize: '.8rem' }}>
      <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: S/ {p.value} M
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [municipalidades, setMunicipalidades] = useState([])
  const [selectedId, setSelectedId] = useState(1)
  const [presupuesto, setPresupuesto] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    getMunicipalidades().then(({ data, isDemo }) => {
      setMunicipalidades(data)
      setIsDemo(isDemo)
    })
  }, [])

  const loadPresupuesto = useCallback(async (id) => {
    setLoading(true); setError(null)
    try {
      const { data, isDemo } = await getPresupuesto(id)
      setPresupuesto(data); setIsDemo(isDemo)
    } catch {
      setError('No se pudo cargar el presupuesto.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPresupuesto(selectedId) }, [selectedId, loadPresupuesto])

  return (
    <main className="page dashboard-page">
      <div className="container">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Dashboard Presupuestal</h1>
            <p className="dash-sub">Consulta el presupuesto y ejecución de gasto municipal · Año 2024</p>
          </div>
          {isDemo && <span className="demo-badge"><span>DEMO</span></span>}
        </div>

        {isDemo && <DemoBanner />}

        {/* Selector */}
        <div className="selector-row">
          <label className="selector-label">Municipalidad</label>
          <div className="select-wrap">
            <select
              value={selectedId}
              onChange={e => setSelectedId(Number(e.target.value))}
              className="muni-select"
            >
              {municipalidades.map(m => (
                <option key={m.id} value={m.id}>{m.nombre}</option>
              ))}
            </select>
            <ChevronDown size={16} className="select-icon" />
          </div>
        </div>

        {loading ? <LoadingSpinner text="Cargando presupuesto..." /> :
         error   ? <ErrorState message={error} /> :
         presupuesto && (
          <>
            {/* KPIs */}
            <div className="grid-4" style={{ marginBottom: 24 }}>
              <KpiCard label="PIA" value={fmt(presupuesto.pia)} sub="Presupuesto Institucional de Apertura" color="var(--navy)" />
              <KpiCard label="PIM" value={fmt(presupuesto.pim)} sub="Presupuesto Institucional Modificado" color="var(--navy-mid)" />
              <KpiCard label="Devengado" value={fmt(presupuesto.devengado)} sub="Gasto comprometido y devengado" color="var(--teal)" />
              <KpiCard label="Ejecución" value={`${presupuesto.ejecucion}%`} sub="Sobre el PIM" color={presupuesto.ejecucion >= 75 ? 'var(--success)' : 'var(--warning)'} />
            </div>

            {/* Barra de ejecución */}
            <div className="card" style={{ marginBottom: 24 }}>
              <EjecucionBar value={presupuesto.ejecucion} />
            </div>

            {/* Gráficos */}
            <div className="dash-charts">
              {/* Línea mensual */}
              <div className="card chart-card">
                <div className="section-header">
                  <span className="section-title"><Activity size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />Ejecución mensual</span>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={presupuesto.mensual} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" />
                    <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="pim" name="PIM" stroke="var(--gray-400)" strokeDasharray="4 2" dot={false} />
                    <Line type="monotone" dataKey="devengado" name="Devengado" stroke="var(--teal)" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Pie sectores */}
              <div className="card chart-card">
                <div className="section-header">
                  <span className="section-title"><Wallet size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />Distribución por sector</span>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={presupuesto.sectores} dataKey="monto" nameKey="nombre" cx="50%" cy="50%" outerRadius={80} label={({ nombre, porcentaje }) => `${nombre} ${porcentaje}%`} labelLine={false}>
                      {presupuesto.sectores.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => fmt(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Barras por sector */}
            <div className="card" style={{ marginTop: 24 }}>
              <div className="section-header">
                <span className="section-title"><Target size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />Gasto por sector (S/ millones)</span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={presupuesto.sectores} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" vertical={false} />
                  <XAxis dataKey="nombre" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1e6).toFixed(0)}M`} />
                  <Tooltip formatter={v => fmt(v)} />
                  <Bar dataKey="monto" name="Monto" radius={[4, 4, 0, 0]}>
                    {presupuesto.sectores.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
