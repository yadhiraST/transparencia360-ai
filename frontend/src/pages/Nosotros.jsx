import { GitBranch, Link, Globe } from 'lucide-react'
import './InfoPages.css'

const EQUIPO = [
  { nombre: 'Integrante 1', rol: 'Backend & API', desc: 'FastAPI, integración MEF, arquitectura de datos.', iniciales: 'I1' },
  { nombre: 'Integrante 2', rol: 'Frontend & UX', desc: 'React, diseño de interfaz, experiencia de usuario.', iniciales: 'I2' },
  { nombre: 'Integrante 3', rol: 'IA & Gemini', desc: 'Agente conversacional, prompts, herramientas.', iniciales: 'I3' },
]

export default function Nosotros() {
  return (
    <main className="page info-page">
      <div className="container">
        <div className="info-hero">
          <div className="team-badge">SAYJTech</div>
          <h1 className="dash-title">Nuestro equipo</h1>
          <p className="dash-sub">Desarrollado para el Hackathon DevFest Lima 2026 con el objetivo de democratizar el acceso a la información pública.</p>
        </div>

        {/* Equipo */}
        <div className="team-grid">
          {EQUIPO.map(m => (
            <div key={m.nombre} className="card team-card">
              <div className="team-avatar">{m.iniciales}</div>
              <div className="team-name">{m.nombre}</div>
              <div className="team-rol">{m.rol}</div>
              <p className="team-desc">{m.desc}</p>
              <div className="team-links">
                <a href="#" aria-label="GitHub"><GitBranch size={16} /></a>
                <a href="#" aria-label="LinkedIn"><Link size={16} /></a>
              </div>
            </div>
          ))}
        </div>

        {/* ODS 16 */}
        <div className="card ods-card">
          <div className="ods-badge">ODS 16</div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy)', marginBottom: 10 }}>
            Paz, Justicia e Instituciones Sólidas
          </h2>
          <p style={{ fontSize: '.875rem', color: 'var(--gray-600)', lineHeight: 1.7, maxWidth: 640 }}>
            Transparencia360 AI contribuye al Objetivo de Desarrollo Sostenible 16 de la ONU al facilitar el acceso ciudadano
            a información sobre el gasto público, promoviendo la rendición de cuentas, la transparencia institucional
            y la participación informada de la ciudadanía en la gestión del Estado.
          </p>
          <a href="https://www.undp.org/es/sustainable-development-goals/paz-justicia-e-instituciones-solidas" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ marginTop: 16, fontSize: '.8rem' }}>
            <Globe size={14} /> Conocer más sobre el ODS 16
          </a>
        </div>

        {/* Hackathon */}
        <div className="card" style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '.72rem', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--gray-400)', marginBottom: 4 }}>Evento</div>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--navy)' }}>Hackathon DevFest Lima 2026</div>
          </div>
          <div style={{ width: 1, height: 40, background: 'var(--gray-200)' }} />
          <div>
            <div style={{ fontSize: '.72rem', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--gray-400)', marginBottom: 4 }}>Tecnologías</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['React', 'FastAPI', 'Gemini', 'MEF Open Data'].map(t => (
                <span key={t} style={{ background: 'var(--gray-100)', border: '1px solid var(--gray-200)', borderRadius: 99, padding: '3px 10px', fontSize: '.75rem', color: 'var(--gray-600)' }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
