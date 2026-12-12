import { GitBranch, Link, Globe } from 'lucide-react'
import './InfoPages.css'

const EQUIPO = [
  { nombre: 'Yadhira', rol: 'Frontend & UX/UI', desc: 'React, diseño de interfaz y experiencia de usuario.', iniciales: 'Y' },
  { nombre: 'Jesús', rol: 'Ingeniería de datos', desc: 'Procesamiento, limpieza y estructuración de datos MEF.', iniciales: 'J' },
  { nombre: 'Jadir', rol: 'IA & Gemini', desc: 'Agente conversacional, prompts y herramientas.', iniciales: 'J' },
  { nombre: 'Sebastián', rol: 'Backend & API', desc: 'FastAPI, integración MEF y arquitectura de datos.', iniciales: 'S' },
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
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy)', marginBottom: 10, fontFamily: 'var(--font-heading)' }}>
            Paz, Justicia e Instituciones Sólidas
          </h2>
          <p style={{ fontSize: '.875rem', color: 'var(--gray-600)', lineHeight: 1.7, maxWidth: 640 }}>
            Transparencia360 AI contribuye al Objetivo de Desarrollo Sostenible 16 de la ONU al facilitar el acceso ciudadano
            a información sobre el gasto público, promoviendo la rendición de cuentas, la transparencia institucional
            y la participación informada de la ciudadanía en la gestión del Estado.
          </p>
          <a href="https://www.undp.org/es/sustainable-development-goals/paz-justicia-e-instituciones-solidas" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ marginTop: 20, fontSize: '.8rem' }}>
            <Globe size={14} /> Conocer más sobre el ODS 16
          </a>
        </div>

        {/* Hackathon */}
        <div className="card" style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '.72rem', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--gray-400)', marginBottom: 6 }}>Evento</div>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--navy)', fontFamily: 'var(--font-heading)' }}>Hackathon DevFest Lima 2026</div>
          </div>
          <div style={{ width: 1, height: 40, background: 'var(--gray-200)', display: 'none' }} className="divider-mobile" />
          <div style={{ width: 1, height: 40, background: 'var(--gray-200)' }} />
          <div>
            <div style={{ fontSize: '.72rem', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--gray-400)', marginBottom: 6 }}>Tecnologías</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['React', 'FastAPI', 'Gemini API', 'MEF Open Data'].map(t => (
                <span key={t} style={{ background: 'var(--gray-100)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)', padding: '4px 10px', fontSize: '.75rem', fontWeight: 500, color: 'var(--gray-600)' }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}