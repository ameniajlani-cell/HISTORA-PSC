import { createContext, useContext, useState, useCallback } from 'react'

const ToastCtx = createContext(null)

let _addToast = null
export const toast = (msg, type = 'info', ms = 3500) => _addToast?.(msg, type, ms)

export default function Toast() {
  const [items, setItems] = useState([])

  _addToast = useCallback((msg, type, ms) => {
    const id = Date.now()
    setItems(prev => [...prev, { id, msg, type }])
    setTimeout(() => setItems(prev => prev.filter(t => t.id !== id)), ms)
  }, [])

  const colors = { info: 'var(--gold)', success: 'var(--teal)', error: 'var(--coral)' }

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9000,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      {items.map(item => (
        <div key={item.id} style={{
          background: 'var(--surface)', border: '1px solid var(--border2)',
          borderLeft: `3px solid ${colors[item.type] || colors.info}`,
          borderRadius: 'var(--radius)', padding: '12px 18px',
          fontSize: 14, color: 'var(--text-bright)', boxShadow: 'var(--shadow)',
          maxWidth: 320, animation: 'fadeUp .3s ease both',
        }}>
          {item.msg}
        </div>
      ))}
    </div>
  )
}
