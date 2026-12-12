import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { BarChart3, Sparkles, GitCompare, Database, Users, Menu, X } from 'lucide-react'
import './Navbar.css'

const links = [
  { to: '/dashboard',     label: 'Dashboard',     icon: BarChart3 },
  { to: '/asistente',     label: 'Asistente IA',  icon: Sparkles },
  { to: '/comparador',    label: 'Comparador',    icon: GitCompare },
  { to: '/datos-abiertos',label: 'Datos abiertos',icon: Database },
  { to: '/nosotros',      label: 'Nosotros',      icon: Users },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <NavLink to="/" className="navbar-brand" onClick={() => setOpen(false)}>
          <span className="brand-icon"><BarChart3 size={18} /></span>
          <span className="brand-name">Transparencia<strong>360</strong></span>
        </NavLink>

        <ul className={`navbar-links ${open ? 'open' : ''}`}>
          {links.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>
                <Icon size={16} strokeWidth={1.5} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <button className="navbar-toggle" onClick={() => setOpen(o => !o)} aria-label="Menú">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </nav>
  )
}
