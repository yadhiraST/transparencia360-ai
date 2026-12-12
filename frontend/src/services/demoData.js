// ⚠️ DEMO — Datos simulados para desarrollo. No representan cifras oficiales.

export const MUNICIPALIDADES_DEMO = [
  { id: 1, codigo: '150101', nombre: 'Municipalidad Metropolitana de Lima', region: 'Lima', ubigeo: '150101' },
  { id: 2, codigo: '150201', nombre: 'Municipalidad Provincial de Callao', region: 'Callao', ubigeo: '070101' },
  { id: 3, codigo: '040101', nombre: 'Municipalidad Provincial de Arequipa', region: 'Arequipa', ubigeo: '040101' },
  { id: 4, codigo: '130101', nombre: 'Municipalidad Provincial de Trujillo', region: 'La Libertad', ubigeo: '130101' },
  { id: 5, codigo: '060101', nombre: 'Municipalidad Provincial de Cajamarca', region: 'Cajamarca', ubigeo: '060101' },
  { id: 6, codigo: '250101', nombre: 'Municipalidad Provincial de Ucayali', region: 'Ucayali', ubigeo: '250101' },
]

export const PRESUPUESTO_DEMO = {
  municipalidad: 'Municipalidad Metropolitana de Lima',
  anio: 2024,
  pia: 4_820_000_000,
  pim: 5_340_000_000,
  devengado: 3_980_000_000,
  ejecucion: 74.5,
  mensual: [
    { mes: 'Ene', devengado: 210, pim: 445 },
    { mes: 'Feb', devengado: 280, pim: 445 },
    { mes: 'Mar', devengado: 340, pim: 445 },
    { mes: 'Abr', devengado: 390, pim: 445 },
    { mes: 'May', devengado: 420, pim: 445 },
    { mes: 'Jun', devengado: 460, pim: 445 },
    { mes: 'Jul', devengado: 510, pim: 445 },
    { mes: 'Ago', devengado: 490, pim: 445 },
    { mes: 'Sep', devengado: 380, pim: 445 },
    { mes: 'Oct', devengado: 0, pim: 445 },
    { mes: 'Nov', devengado: 0, pim: 445 },
    { mes: 'Dic', devengado: 0, pim: 445 },
  ],
  sectores: [
    { nombre: 'Transporte', monto: 1_240_000_000, porcentaje: 31.2 },
    { nombre: 'Educación', monto: 890_000_000, porcentaje: 22.4 },
    { nombre: 'Salud', monto: 720_000_000, porcentaje: 18.1 },
    { nombre: 'Saneamiento', monto: 540_000_000, porcentaje: 13.6 },
    { nombre: 'Seguridad', monto: 380_000_000, porcentaje: 9.5 },
    { nombre: 'Otros', monto: 210_000_000, porcentaje: 5.2 },
  ],
}

export const COMPARACION_DEMO = {
  municipalidadA: {
    nombre: 'Municipalidad Metropolitana de Lima',
    pia: 4_820_000_000,
    pim: 5_340_000_000,
    devengado: 3_980_000_000,
    ejecucion: 74.5,
    poblacion: 10_628_470,
    gastoPerCapita: 374.5,
  },
  municipalidadB: {
    nombre: 'Municipalidad Provincial de Arequipa',
    pia: 980_000_000,
    pim: 1_120_000_000,
    devengado: 890_000_000,
    ejecucion: 79.5,
    poblacion: 1_080_635,
    gastoPerCapita: 823.6,
  },
  comparativa: [
    { indicador: 'PIA (M S/)', a: 4820, b: 980 },
    { indicador: 'PIM (M S/)', a: 5340, b: 1120 },
    { indicador: 'Devengado (M S/)', a: 3980, b: 890 },
    { indicador: 'Ejecución %', a: 74.5, b: 79.5 },
    { indicador: 'Gasto per cápita', a: 374.5, b: 823.6 },
  ],
}

export const CHAT_RESPONSES_DEMO = {
  default: {
    respuesta: 'Esta es una respuesta de demostración. El agente Gemini estará disponible cuando el backend esté conectado.',
    fuentes: ['Consulta de Amigable — MEF', 'SIAF — Sistema Integrado de Administración Financiera'],
    herramientas: ['buscar_presupuesto', 'calcular_ejecucion'],
  },
}
