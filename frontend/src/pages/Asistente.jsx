import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Wrench, BookOpen, Sparkles, RotateCcw } from 'lucide-react'
import { postChat } from '../services/api'
import DemoBanner from '../components/DemoBanner'
import './Asistente.css'

const SUGERIDAS = [
  '¿Cuánto ejecutó Lima en educación en 2024?',
  '¿Qué municipalidad tuvo mayor ejecución presupuestal?',
  '¿Cómo se distribuye el gasto en Arequipa?',
  '¿Qué es el PIM y cómo se diferencia del PIA?',
  '¿Cuál es el gasto per cápita de Trujillo?',
]

function MsgBubble({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`msg-row ${isUser ? 'msg-user' : 'msg-ai'}`}>
      <div className="msg-avatar">
        {isUser ? <User size={15} /> : <Bot size={15} />}
      </div>
      <div className="msg-content">
        <div className="msg-bubble">
          <p>{msg.content}</p>
        </div>
        {msg.herramientas?.length > 0 && (
          <div className="msg-tools">
            <Wrench size={12} />
            {msg.herramientas.map(t => <span key={t} className="tool-chip">{t}</span>)}
          </div>
        )}
        {msg.fuentes?.length > 0 && (
          <div className="msg-sources">
            <BookOpen size={12} />
            <span>Fuentes: {msg.fuentes.join(' · ')}</span>
          </div>
        )}
        {msg.isDemo && <span className="demo-badge" style={{ marginTop: 6 }}>DEMO</span>}
      </div>
    </div>
  )
}

export default function Asistente() {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      content: 'Hola, soy el asistente de Transparencia360. Puedo ayudarte a entender el presupuesto y gasto público de las municipalidades del Perú. ¿Qué deseas consultar?',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isDemo, setIsDemo] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (texto) => {
    const msg = texto || input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    try {
      const historial = messages.map(m => ({ role: m.role, content: m.content }))
      const { data, isDemo: demo } = await postChat(msg, historial)
      setIsDemo(demo)
      setMessages(prev => [...prev, {
        role: 'ai',
        content: data.respuesta,
        fuentes: data.fuentes,
        herramientas: data.herramientas,
        isDemo: demo,
      }])
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: 'Ocurrió un error. Intenta de nuevo.' }])
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setMessages([{
      role: 'ai',
      content: 'Hola, soy el asistente de Transparencia360. ¿Qué deseas consultar?',
    }])
  }

  return (
    <main className="page asistente-page">
      <div className="container asistente-layout">
        {/* Sidebar */}
        <aside className="asistente-sidebar">
          <div className="sidebar-section">
            <div className="sidebar-label"><Sparkles size={13} /> Preguntas sugeridas</div>
            {SUGERIDAS.map(q => (
              <button key={q} className="sugerida-btn" onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
          <div className="sidebar-section">
            <div className="sidebar-label">Acerca del asistente</div>
            <p className="sidebar-info">
              Powered by <strong>Gemini</strong>. Responde con datos del MEF y cita fuentes oficiales.
              En modo DEMO las respuestas son simuladas.
            </p>
          </div>
        </aside>

        {/* Chat */}
        <div className="chat-panel">
          <div className="chat-header">
            <div className="chat-header-left">
              <div className="chat-avatar"><Bot size={18} /></div>
              <div>
                <div className="chat-title">Asistente Transparencia360</div>
                <div className="chat-subtitle">Gemini · Datos MEF</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {isDemo && <span className="demo-badge">DEMO</span>}
              <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '.78rem' }} onClick={reset}>
                <RotateCcw size={13} /> Nueva conversación
              </button>
            </div>
          </div>

          {isDemo && <div style={{ padding: '0 20px' }}><DemoBanner /></div>}

          <div className="chat-messages">
            {messages.map((msg, i) => <MsgBubble key={i} msg={msg} />)}
            {loading && (
              <div className="msg-row msg-ai">
                <div className="msg-avatar"><Bot size={15} /></div>
                <div className="msg-content">
                  <div className="msg-bubble typing">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="chat-input-row">
            <input
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Escribe tu pregunta sobre el gasto público..."
              disabled={loading}
            />
            <button className="send-btn" onClick={() => send()} disabled={!input.trim() || loading}>
              <Send size={17} />
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
