import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { GitCompare, ChevronDown } from 'lucide-react'
import { getMunicipalidades, getComparacion } from '../services/api'
import { LoadingSpinner, ErrorState } from '../components/States'
import DemoBanner from '../components/DemoBanner'
import './Comparador.css'

const fmt = n => {
  if (n >= 1e9) return `S/ ${(n / 1e9).toFixed(2)} B`
  if (n >= 1e6) return `S/ ${(n / 1e6).toFixed(1)} M`
  return `${n}`
}

export default function Comparador() {
  const [municipalidades, setMunicipalidades] = useState([])
  const [idA, setIdA] = useState(1)
  const [idB, setIdB] = useState(3)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    getMunicipalidades().then(({ data }) => setMunicipalidades(data))
  }, [])

  const comparar = async () => {
    if (idA === idB) return
    setLoading(true); setError(null)
    try {
      const { data: res, isDemo: demo } = await getComparacion(idA, idB)
      setData(res); setIsDemo(demo)
    } catch {
      setError('No se pudo cargar la comparación.')
    } finally {
      setLoading(false)
    }
  }

  const indicadores = data ? [
    { label: 'PIA', a: fmt(data.municipalidadA.pia), b: fmt(data.municipalidadB.pia) },
    { label: 'PIM', a: fmt(data.municipalidadA.pim), b: fmt(data.municipalidadB.pim) },
    { label: 'Devengado', a: fmt(data.municipalidadA.devengado), b: fmt(data.municipalidadB.devengado) },
    { label: 'Ejecución', a: `${data.municipalidadA.ejecucion}%`, b: `${data.municipalidadB.ejecucion}%` },
    { label: 'Gasto per cápita', a: `S/ ${data.municipalidadA.gastoPerCapita}`, b: `S/ ${data.municipalidadB.gastoPerCapita}` },
  ] : []

  return (
    <main className="page comparador-page">
      <div className="container">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Comparador de Municipalidades</h1>
            <p className="dash-sub">Compara indicadores presupuestales entre dos municipalidades · 2024</p>
          </div>
          {isDemo && <span className="demo-badge">DEMO</span>}
        </div>

        {isDemo && data && <DemoBanner />}

        <div className="comp-selectors card">
          <div className="comp-select-group">
            <label className="selector-label">Municipalidad A</label>
            <div className="select-wrap">
              <select className="muni-select" value={idA} onChange={e => setIdA(Number(e.target.value))}>
                {municipalidades.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
              </select>
              <ChevronDown size={16} className="select-icon" />
            </div>
          </div>
          <div className="comp-vs"><GitCompare size={20} /></div>
          <div className="comp-select-group">
            <label className="selector-label">Municipalidad B</label>
            <div className="select-wrap">
              <select className="muni-select" value={idB} onChange={e => setIdB(Number(e.target.value))}>
                {municipalidades.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
              </select>
              <ChevronDown size={16} className="select-icon" />
            </div>
          </div>
          <button className="btn btn-primary" onClick={comparar} disabled={idA === idB || loading}>
            Comparar
          </button>
        </div>

        {loading ? <LoadingSpinner text="Comparando municipalidades..." /> :
         error   ? <ErrorState message={error} /> :
         data && (
          <>
            {/* Tabla de indicadores */}
            <div className="card" style={{ marginTop: 24 }}>
              <div className="section-header">
                <span className="section-title">Indicadores clave</span>
              </div>
              <table className="comp-table">
                <thead>
                  <tr>
                    <th>Indicador</th>
                    <th className="col-a">{data.municipalidadA.nombre}</th>
                    <th className="col-b">{data.municipalidadB.nombre}</th>
                  </tr>
                </thead>
                <tbody>
                  {indicadores.map(row => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      <td className="col-a">{row.a}</td>
                      <td className="col-b">{row.b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Gráfico comparativo */}
            <div className="card" style={{ marginTop: 20 }}>
              <div className="section-header">
                <span className="section-title">Comparación visual</span>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.comparativa} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" vertical={false} />
                  <XAxis dataKey="indicador" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="a" name={data.municipalidadA.nombre.split(' ').slice(-1)[0]} fill="var(--navy)" radius={[4,4,0,0]} />
                  <Bar dataKey="b" name={data.municipalidadB.nombre.split(' ').slice(-1)[0]} fill="var(--teal)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {!data && !loading && !error && (
          <div className="state-center" style={{ marginTop: 40 }}>
            <GitCompare size={40} />
            <p>Selecciona dos municipalidades y presiona <strong>Comparar</strong></p>
          </div>
        )}
      </div>
    </main>
  )
}
