import { 
  ExternalLink, Database, FileText, AlertTriangle, 
  ShieldCheck, Calendar, Search, CheckCircle2 
} from 'lucide-react'
import './InfoPages.css'

const FUENTES = [
  {
    nombre: '2026-Gasto-Mensual.csv',
    url: 'https://www.datosabiertos.gob.pe/dataset/presupuesto-y-ejecuci%C3%B3n-de-gasto/resource/94e4c35a-aa6c-4192-a481-72ab32fb682f',
    descripcion: 'Información sobre el presupuesto público y la ejecución del gasto.'
  },
  {
    nombre: 'Gastos_Diccionario.csv',
    url: 'https://fs.datosabiertos.mef.gob.pe/datastorefiles/Gastos_Diccionario.csv',
    descripcion: 'Diccionario oficial para interpretar las variables presupuestales.'
  },
  {
    nombre: '2026-Ingreso-Mensual.csv',
    url: 'https://www.datosabiertos.gob.pe/dataset/presupuesto-y-ejecuci%C3%B3n-de-ingreso/resource/cda6a2a4-e687-4a06-b527-c59526232cef',
    descripcion: 'Información sobre los ingresos y la recaudación de recursos públicos.'
  }
]

const METODOLOGIA = [
  'Agrupación de información presupuestal por departamentos.',
  'Montos expresados en soles (S/).',
  'Fórmula de ejecución: Devengado / PIM × 100.',
  'Procesamiento de datos con Python (Pandas / DuckDB).',
  'Cobertura geográfica actual: 25 registros departamentales.'
]

const LIMITACIONES = [
  'El año fiscal y la fecha de corte están pendientes de confirmación final.',
  'Indicadores sujetos a validación de periodo y cobertura.',
  'No incluye actualmente consultas detalladas sobre obras o contratos.',
  'No se realizan acusaciones de corrupción a partir de los indicadores mostrados.'
]

const DATASETS_PROCESADOS = [
  'resumen_pim_departamento.csv',
  'resumen_devengado_departamento.csv',
  'resumen_ejecucion_departamento.csv'
]

export default function DatosAbiertos() {
  return (
    <main className="page info-page">
      <div className="container">
        <div className="info-hero">
          <h1 className="dash-title">Datos Abiertos</h1>
          <p className="dash-sub">Fuentes oficiales, procesamiento, metodología y limitaciones del proyecto.</p>
        </div>

        <div className="info-grid">
          {/* Columna Izquierda: Fuentes Oficiales */}
          <div className="card">
            <div className="section-header">
              <span className="section-title">
                <Database size={16} style={{ marginRight: 8, verticalAlign: 'middle', color: 'var(--teal)' }} /> 
                Fuentes Oficiales
              </span>
            </div>
            <p style={{ fontSize: '.85rem', color: 'var(--gray-600)', marginBottom: 20 }}>
              Datos extraídos del Ministerio de Economía y Finanzas (MEF) a través de la Plataforma Nacional de Datos Abiertos del Perú.
            </p>

            <div className="sources-list">
              {FUENTES.map((f, i) => (
                <a key={i} href={f.url} target="_blank" rel="noopener noreferrer" className="source-link">
                  <div className="source-icon"><FileText size={18} /></div>
                  <div className="source-info">
                    <div className="source-name">
                      {f.nombre} <ExternalLink size={12} className="ext-icon" />
                    </div>
                    <div className="source-desc">{f.descripcion}</div>
                  </div>
                </a>
              ))}
            </div>

            <div className="info-note" style={{ marginTop: 24 }}>
              <Calendar size={16} color="var(--navy)" />
              <div>
                <strong>Periodo de información</strong>
                <p>Ejercicio fiscal y fecha de corte pendientes de confirmación en los archivos procesados.</p>
              </div>
            </div>
          </div>

          {/* Columna Derecha: Metodología y Limitaciones */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="card">
              <div className="section-header">
                <span className="section-title">
                  <Search size={16} style={{ marginRight: 8, verticalAlign: 'middle', color: 'var(--teal)' }} /> 
                  Metodología
                </span>
              </div>
              <ul className="method-list">
                {METODOLOGIA.map((m, i) => (
                  <li key={i}>
                    <CheckCircle2 size={14} color="var(--teal)" style={{ marginTop: 4, flexShrink: 0 }} />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card limitation-card">
              <div className="section-header">
                <span className="section-title" style={{ color: 'var(--warning)' }}>
                  <AlertTriangle size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} /> 
                  Limitaciones
                </span>
              </div>
              <ul className="method-list">
                {LIMITACIONES.map((l, i) => (
                  <li key={i}>
                    <span className="bullet-warning">!</span>
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sección Inferior: Datasets Procesados */}
        <div className="card" style={{ marginTop: 24 }}>
          <div className="section-header">
            <span className="section-title">
              <ShieldCheck size={16} style={{ marginRight: 8, verticalAlign: 'middle', color: 'var(--navy)' }} /> 
              Datasets procesados por SAYJTech
            </span>
          </div>
          <p style={{ fontSize: '.85rem', color: 'var(--gray-600)', marginBottom: 16 }}>
            Para optimizar el rendimiento y las consultas del agente inteligente, el equipo procesó los datos originales del MEF en los siguientes archivos estructurados:
          </p>
          <div className="dataset-tags">
            {DATASETS_PROCESADOS.map((d, i) => (
              <div key={i} className="dataset-tag">
                <Database size={14} color="var(--navy)" />
                {d}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}