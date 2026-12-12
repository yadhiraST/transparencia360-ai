import axios from 'axios'
import {
  MUNICIPALIDADES_DEMO,
  PRESUPUESTO_DEMO,
  COMPARACION_DEMO,
  CHAT_RESPONSES_DEMO,
} from './demoData'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: BASE, timeout: 8000 })

const delay = (ms = 600) => new Promise(r => setTimeout(r, ms))

// Cada función intenta el endpoint real; si falla, devuelve datos DEMO.
export async function getMunicipalidades() {
  try {
    const { data } = await api.get('/api/municipalidades')
    return { data, isDemo: false }
  } catch {
    await delay()
    return { data: MUNICIPALIDADES_DEMO, isDemo: true }
  }
}

export async function getPresupuesto(municipalidadId, anio = 2024) {
  try {
    const { data } = await api.get('/api/presupuesto', { params: { municipalidad_id: municipalidadId, anio } })
    return { data, isDemo: false }
  } catch {
    await delay()
    return { data: PRESUPUESTO_DEMO, isDemo: true }
  }
}

export async function getSectores(municipalidadId) {
  try {
    const { data } = await api.get('/api/sectores', { params: { municipalidad_id: municipalidadId } })
    return { data, isDemo: false }
  } catch {
    await delay()
    return { data: PRESUPUESTO_DEMO.sectores, isDemo: true }
  }
}

export async function getComparacion(idA, idB) {
  try {
    const { data } = await api.get('/api/comparar', { params: { id_a: idA, id_b: idB } })
    return { data, isDemo: false }
  } catch {
    await delay()
    return { data: COMPARACION_DEMO, isDemo: true }
  }
}

export async function postChat(mensaje, historial = []) {
  try {
    const { data } = await api.post('/api/chat', { mensaje, historial })
    return { data, isDemo: false }
  } catch {
    await delay(900)
    return {
      data: {
        respuesta: `Respuesta DEMO para: "${mensaje}". Conecta el backend para activar Gemini.`,
        fuentes: CHAT_RESPONSES_DEMO.default.fuentes,
        herramientas: CHAT_RESPONSES_DEMO.default.herramientas,
      },
      isDemo: true,
    }
  }
}
