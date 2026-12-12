import axios from 'axios'
import { MUNICIPALIDADES_DEMO, PRESUPUESTO_DEMO, COMPARACION_DEMO } from './demoData'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const api = axios.create({ baseURL: BASE, timeout: 8000 })
const delay = (ms = 400) => new Promise(r => setTimeout(r, ms))

export async function getEntidades(q) {
  if (!q || q.length < 2) return { data: [], isDemo: false }
  try {
    const { data } = await api.get('/api/entidades', { params: { q } })
    return { data: data.datos, isDemo: false }
  } catch {
    await delay()
    return { data: MUNICIPALIDADES_DEMO, isDemo: true }
  }
}

export async function getEjecucion(entidad, anio = 2026) {
  try {
    const { data } = await api.get('/api/ejecucion', { params: { entidad, anio } })
    return { data: data.datos, isDemo: false }
  } catch {
    await delay()
    return { data: PRESUPUESTO_DEMO, isDemo: true }
  }
}

export async function getRankingFunciones(entidad, anio = 2026) {
  try {
    const { data } = await api.get('/api/ranking-funciones', { params: { entidad, anio } })
    return { data: data.datos.funciones, isDemo: false }
  } catch {
    await delay()
    return { data: PRESUPUESTO_DEMO.sectores, isDemo: true }
  }
}

export async function postChat(mensaje, historial = []) {
  try {
    const historialMapeado = historial.map(m => ({
      rol: m.role === 'user' ? 'usuario' : 'asistente',
      texto: m.content
    }))
    const { data } = await api.post('/chat', { mensaje, historial: historialMapeado },  {
    timeout: 120000
  })
    return { 
      data: { respuesta: data.respuesta, fuentes: data.fuentes, herramientas: data.herramientas_usadas }, 
      isDemo: false 
    }
  } catch {
    await delay(900)
    return {
      data: { respuesta: `Backend desconectado. No pude procesar: "${mensaje}".`, fuentes: ["MEF"], herramientas: [] },
      isDemo: true,
    }
  }
}

// Dejamos esta función para que Comparador no explote, pero usaremos getEjecucion en su lugar
export async function getComparacion() {
  await delay()
  return { data: COMPARACION_DEMO, isDemo: true }
}
export async function getResumenDepartamentos() {
  const { data } = await api.get(
    '/api/departamentos/resumen',
    { timeout: 15000 }
  )

  return data
} 