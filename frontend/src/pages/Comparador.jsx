import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { ChevronDown, ArrowLeftRight } from 'lucide-react'
import { getEjecucion } from '../services/api'
import { LoadingSpinner } from '../components/States'
import DemoBanner from '../components/DemoBanner'
import './Comparador.css'

const ENTIDADES = [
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

export default function Comparador() {
  const [entidadA, setEntidadA] = useState(ENTIDADES[0])
  const [entidadB, setEntidadB] = useState(ENTIDADES[1])
  const [dataA, setDataA] = useState(null)
  const [dataB, setDataB] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const [resA, resB] = await Promise.all([
        getEjecucion(entidadA),
        getEjecucion(entidadB)
      ])
      if (!resA.data.error) setDataA(resA.data)
      if (!resB.data.error) setDataB(resB.data)
      setIsDemo(resA.isDemo || resB.isDemo)
      setLoading(false)
    }
    fetchData()
  }, [entidadA, entidadB])

  const chartData = dataA && dataB ? [
    { name: 'PIA', [entidadA]: dataA.pia, [entidadB]: dataB.pia },
    { name: 'PIM', [entidadA]: dataA.pim, [entidadB]: dataB.pim },
    { name: 'Devengado', [entidadA]: dataA.devengado, [entidadB]: dataB.devengado },
  ] : []

  return (
    <main className="page info-page">
      <div className="container">
        <div className="info-hero">
          <h1 className="dash-title">Comparador de Municipalidades</h1>
          <p className="dash-sub">Compara el presupuesto y ejecución entre dos entidades</p>
        </div>

        {isDemo && <DemoBanner />}

        <div className="compare-selectors">
          <div className="select-wrap">
            <label className="selector-label">Entidad A</label>
            <select value={entidadA} onChange={e => setEntidadA(e.target.value)} className="muni-select">
              {ENTIDADES.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
            <ChevronDown size={16} className="select-icon" />
          </div>

          <ArrowLeftRight size={20} color="var(--gray-400)" />

          <div className="select-wrap">
            <label className="selector-label">Entidad B</label>
            <select value={entidadB} onChange={e => setEntidadB(e.target.value)} className="muni-select">
              {ENTIDADES.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
            <ChevronDown size={16} className="select-icon" />
          </div>
        </div>

        {loading ? <LoadingSpinner text="Comparando datos..." /> : (
          <>
            <div className="grid-3" style={{ marginTop: 24 }}>
              <div className="stat-card">
                <div className="stat-label">Ejecución {entidadA.split('DE ')[1]}</div>
                <div className="stat-value" style={{ color: 'var(--navy)' }}>{dataA?.ejecucion_pct || 0}%</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Ejecución {entidadB.split('DE ')[1]}</div>
                <div className="stat-value" style={{ color: 'var(--teal)' }}>{dataB?.ejecucion_pct || 0}%</div>
              </div>
            </div>

            <div className="card" style={{ marginTop: 24 }}>
              <div className="section-header">
                <span className="section-title">Comparativa Presupuestal (S/)</span>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `S/ ${(v/1e6).toFixed(1)}M`} />
                  <Tooltip formatter={v => fmt(v)} />
                  <Legend />
                  <Bar dataKey={entidadA} fill="var(--navy)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey={entidadB} fill="var(--teal)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </main>
  )
}