import { AlertCircle, SearchX } from 'lucide-react'

export function LoadingSpinner({ text = 'Cargando...' }) {
  return (
    <div className="state-center">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  )
}

export function ErrorState({ message = 'Ocurrió un error al cargar los datos.' }) {
  return (
    <div className="state-center">
      <AlertCircle size={32} color="var(--danger)" />
      <p>{message}</p>
    </div>
  )
}

export function EmptyState({ message = 'No hay datos disponibles.' }) {
  return (
    <div className="state-center">
      <SearchX size={32} />
      <p>{message}</p>
    </div>
  )
}
