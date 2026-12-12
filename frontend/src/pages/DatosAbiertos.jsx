import { ExternalLink, Calendar, AlertTriangle, CheckCircle, Database } from 'lucide-react'
import './InfoPages.css'

const FUENTES = [
  { nombre: 'Consulta Amigable — MEF', url: 'https://apps5.mineco.gob.pe/transparencia/Navegador/default.aspx', desc: 'Portal de transparencia económica del Ministerio de Economía y Finanzas.' },
  { nombre: 'SIAF — Sistema Integrado de Administración Financiera', url: 'https://www.mef.gob.pe/es/siaf', desc: 'Sistema oficial de registro de operaciones financieras del Estado peruano.' },
  { nombre: 'API de Datos Abiertos del MEF', url: 'https://datosabiertos.mef.gob.pe', desc: 'Plataforma de datos abiertos con información presupuestal en formato estructurado.' },
]

const LIMITACIONES = [
  'Los datos tienen un desfase de actualización de hasta 48 horas respecto al SIAF.',
  'La información de ejecución es acumulada al último día hábil disponible.',
  'No se incluyen transferencias entre entidades del mismo nivel de gobierno.',
  'Los datos de años anteriores pueden diferir por ajustes y regularizaciones.',
]

export default function DatosAbiertos() {
  return (
    <main className="page info-page">
      <div className="container">
        <div className="info-hero">
          <div className="info-icon-wrap"><Database size={24} /></div>
          <h1 className="dash-title">Datos Abiertos</h1>
          <p className="dash-sub">Fuentes oficiales, metodología y limitaciones de los datos utilizados en Transparencia360 AI</p>
        </div>

        <div className="info-grid">
          {/* Fuentes */}
          <div className="card">
            <div className="section-header">
              <span className="section-title">Fuentes oficiales</span>
            </div>
            <div className="sources-list">
              {FUENTES.map(f => (
                <a key={f.nombre} href={f.url} target="_blank" rel="noopener noreferrer" className="source-item">
                  <div className="source-dot" />
                  <div>
                    <div className="source-name">{f.nombre} <ExternalLink size={12} /></div>
                    <div className="source-desc">{f.desc}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Corte y metodología */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="section-header">
                <span className="section-title"><Calendar size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />Fecha de corte</span>
              </div>
              <p style={{ fontSize: '.875rem', color: 'var(--gray-600)', lineHeight: 1.7 }}>
                Los datos presupuestales corresponden al ejercicio fiscal <strong>2024</strong>, con corte al <strong>30 de septiembre de 2024</strong>.
                La información se actualiza periódicamente desde el SIAF-MEF.
              </p>
            </div>

            <div className="card">
              <div className="section-header">
                <span className="section-title"><CheckCircle size={14} style={{ marginRight: 6, verticalAlign: 'middle', color: 'var(--success)' }} />Metodología</span>
              </div>
              <ul className="method-list">
                <li>Los montos se expresan en <strong>Soles (S/)</strong> corrientes.</li>
                <li>El porcentaje de ejecución se calcula como <strong>Devengado / PIM × 100</strong>.</li>
                <li>El gasto per cápita usa proyecciones poblacionales del <strong>INEI 2024</strong>.</li>
                <li>La clasificación sectorial sigue la estructura funcional del <strong>SIAF</strong>.</li>
              </ul>
            </div>

            <div className="card limitation-card">
              <div className="section-header">
                <span className="section-title"><AlertTriangle size={14} style={{ marginRight: 6, verticalAlign: 'middle', color: 'var(--warning)' }} />Limitaciones</span>
              </div>
              <ul className="method-list">
                {LIMITACIONES.map(l => <li key={l}>{l}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
