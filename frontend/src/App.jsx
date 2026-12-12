import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Asistente from './pages/Asistente'
import Comparador from './pages/Comparador'
import DatosAbiertos from './pages/DatosAbiertos'
import Nosotros from './pages/Nosotros'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"               element={<Home />} />
        <Route path="/dashboard"      element={<Dashboard />} />
        <Route path="/asistente"      element={<Asistente />} />
        <Route path="/comparador"     element={<Comparador />} />
        <Route path="/datos-abiertos" element={<DatosAbiertos />} />
        <Route path="/nosotros"       element={<Nosotros />} />
      </Routes>
    </BrowserRouter>
  )
}
