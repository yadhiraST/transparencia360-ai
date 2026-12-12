import { FlaskConical } from 'lucide-react'

export default function DemoBanner() {
  return (
    <div style={{
      background: '#ede9fe', border: '1px solid #c4b5fd',
      borderRadius: 'var(--radius)', padding: '10px 16px',
      display: 'flex', alignItems: 'center', gap: 10,
      fontSize: '.82rem', color: 'var(--demo-badge)', marginBottom: 24,
    }}>
      <FlaskConical size={15} />
      <span><strong>Modo DEMO</strong> — Los datos mostrados son simulados para desarrollo. No representan cifras oficiales del MEF.</span>
    </div>
  )
}
