import { Link } from 'react-router-dom'
import { BarChart3, Bot, GitCompare, ArrowRight, ShieldCheck, Database } from 'lucide-react'
import './Home.css'

const features = [
  { icon: BarChart3, title: 'Dashboard presupuestal', desc: 'Visualiza PIA, PIM, devengado y ejecución de cualquier municipalidad del Perú.' },
  { icon: Bot,       title: 'Asistente con Gemini',  desc: 'Haz preguntas en lenguaje natural y obtén respuestas con fuentes oficiales.' },
  { icon: GitCompare,title: 'Comparador',             desc: 'Compara dos municipalidades por indicadores clave de gasto público.' },
  { icon: Database,  title: 'Datos abiertos MEF',    desc: 'Accede a la metodología, fuentes y limitaciones de los datos utilizados.' },
]

export default function Home() {
  return (
    <main className="page home-page">
      {/* Hero */}
      <section className="hero-section">
        <div className="container hero-inner">
          <div className="hero-tag">
            <ShieldCheck size={13} />
            Datos oficiales del MEF · Hackathon DevFest Lima 2026
          </div>
          <h1 className="hero-title">
            El dinero público,<br />
            <span className="hero-accent">explicado para todos</span>
          </h1>
          <p className="hero-desc">
            Transparencia360 AI te permite consultar, analizar y comprender el presupuesto
            y la ejecución del gasto de las municipalidades del Perú, con la ayuda de inteligencia artificial.
          </p>
          <div className="hero-actions">
            <Link to="/dashboard" className="btn btn-primary">
              Ver Dashboard <ArrowRight size={16} />
            </Link>
            <Link to="/asistente" className="btn btn-outline hero-btn-outline">
              <Bot size={16} /> Hablar con el Asistente
            </Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-bar" style={{ height: 80, animationDelay: '0s' }} />
          <div className="hero-bar" style={{ height: 120, animationDelay: '.1s' }} />
          <div className="hero-bar" style={{ height: 60, animationDelay: '.2s' }} />
          <div className="hero-bar" style={{ height: 140, animationDelay: '.3s' }} />
          <div className="hero-bar" style={{ height: 100, animationDelay: '.4s' }} />
          <div className="hero-bar accent" style={{ height: 160, animationDelay: '.5s' }} />
          <div className="hero-bar" style={{ height: 90, animationDelay: '.6s' }} />
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <p className="features-label">Funcionalidades</p>
          <h2 className="features-title">Todo lo que necesitas para entender el gasto público</h2>
          <div className="features-grid">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="feature-card">
                <div className="feature-icon"><Icon size={20} /></div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container cta-inner">
          <h2>¿Listo para explorar el presupuesto de tu municipalidad?</h2>
          <Link to="/dashboard" className="btn btn-primary">
            Comenzar ahora <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  )
}
