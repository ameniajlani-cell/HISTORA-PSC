import { useEffect, useRef, useState } from 'react'

export default function QRScanner({ onScan, onClose }) {
  const scannerRef = useRef(null)
  const instanceRef = useRef(null)
  const [status, setStatus] = useState('starting') // starting | scanning | error
  const [manualCode, setManualCode] = useState('')

  useEffect(() => {
    startScanner()
    return () => stopScanner()
  }, [])

  async function startScanner() {
    try {
      const { Html5Qrcode } = await import('html5-qrcode')
      instanceRef.current = new Html5Qrcode('qr-reader-el')
      await instanceRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 240, aspectRatio: 1 },
        (code) => { stopScanner(); onScan(code) },
        () => {}
      )
      setStatus('scanning')
    } catch (err) {
      console.warn('Camera error:', err)
      setStatus('error')
    }
  }

  async function stopScanner() {
    try { await instanceRef.current?.stop() } catch {}
  }

  function handleManual(e) {
    e.preventDefault()
    if (manualCode.trim()) onScan(manualCode.trim())
  }

  return (
    /* Full-screen overlay */
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(9,12,21,0.97)',
      zIndex: 800, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 24,
    }}>
      {/* Close */}
      <button onClick={onClose} style={{
        position: 'absolute', top: 20, right: 20,
        background: 'var(--surface)', border: '1px solid var(--border2)',
        borderRadius: 8, padding: '8px 14px', color: 'var(--text-dim)',
        cursor: 'pointer', fontSize: 13, fontFamily: 'var(--sans)',
      }}>
        ✕ Close
      </button>

      <p style={{ fontFamily: 'var(--serif)', fontSize: '1.3rem', color: 'var(--text-bright)' }}>
        Scan Exhibit QR Code
      </p>

      {/* Scanner frame */}
      <div style={{
        position: 'relative', width: 280, height: 280,
        border: '2px solid var(--gold)', borderRadius: 16, overflow: 'hidden',
      }}>
        {/* Corner accents */}
        {['tl','tr','bl','br'].map(c => (
          <div key={c} style={{
            position: 'absolute',
            top:    c.startsWith('t') ? -2 : 'auto',
            bottom: c.startsWith('b') ? -2 : 'auto',
            left:   c.endsWith('l')   ? -2 : 'auto',
            right:  c.endsWith('r')   ? -2 : 'auto',
            width: 32, height: 32,
            borderColor: 'var(--gold-lt)', borderStyle: 'solid', borderRadius: 4,
            borderWidth: c === 'tl' ? '3px 0 0 3px'
                       : c === 'tr' ? '3px 3px 0 0'
                       : c === 'bl' ? '0 0 3px 3px'
                       :              '0 3px 3px 0',
          }}/>
        ))}

        {/* html5-qrcode mounts here */}
        <div id="qr-reader-el" style={{ width: '100%', height: '100%' }} />

        {/* Scan line animation */}
        {status === 'scanning' && (
          <div style={{
            position: 'absolute', left: '8%', right: '8%', height: 2,
            background: 'linear-gradient(90deg, transparent, var(--gold), transparent)',
            animation: 'scanLine 2s linear infinite',
          }}/>
        )}
      </div>

      <p style={{ fontSize: 13, color: 'var(--text-dim)', textAlign: 'center', maxWidth: 260 }}>
        {status === 'error'
          ? 'Camera unavailable — enter the code below'
          : 'Align the QR marker in the frame'}
      </p>

      {/* Manual fallback */}
      <form onSubmit={handleManual} style={{ display: 'flex', gap: 8 }}>
        <input
          value={manualCode}
          onChange={e => setManualCode(e.target.value)}
          placeholder="Paste QR code manually"
          style={{
            background: 'var(--surface)', border: '1px solid var(--border2)',
            borderRadius: 8, padding: '10px 14px', color: 'var(--text-bright)',
            fontFamily: 'var(--sans)', fontSize: 14, outline: 'none', width: 210,
          }}
        />
        <button type="submit" style={{
          background: 'var(--gold)', border: 'none', borderRadius: 8,
          padding: '10px 16px', cursor: 'pointer', fontFamily: 'var(--sans)',
          fontWeight: 500, fontSize: 13, color: '#090c15',
        }}>
          Go
        </button>
      </form>
    </div>
  )
}
