import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../lib/AppContext'
import { QR } from '../lib/supabase'
import QRScanner from '../components/QRScanner'
import { toast } from '../components/Toast'

export default function ScanPage() {
  const nav = useNavigate()
  const { logEvent, t } = useApp()
  const [searchParams] = useSearchParams()
  const [scannerOpen, setScannerOpen] = useState(false)
  const [validating,  setValidating]  = useState(false)

  // Auto-validate if ?code= is in the URL (visitor scanned a printed QR)
  useEffect(() => {
    const code = searchParams.get('code')
    if (code) handleCode(code)
  }, [])

  async function handleCode(code) {
    setScannerOpen(false)
    setValidating(true)
    try {
      const { sceneId } = await QR.validate(code)
      logEvent('qr_scanned', sceneId)
      toast('Scene found!', 'success')
      nav(`/scene/${sceneId}`)
    } catch (err) {
      toast(t('qr_not_found','QR code not recognised. Try again.'), 'error')
      console.warn(err)
    } finally {
      setValidating(false)
    }
  }

  if (validating) {
    return (
      <div style={{
        paddingTop:60, minHeight:'100dvh',
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center', gap:20,
      }}>
        <div style={{
          width:36, height:36, border:'2px solid var(--border2)',
          borderTopColor:'var(--gold)', borderRadius:'50%',
          animation:'spin .8s linear infinite',
        }}/>
        <p style={{ fontFamily:'var(--serif)', fontStyle:'italic', color:'var(--gold)' }}>
          Verifying QR code…
        </p>
      </div>
    )
  }

  return (
    <div style={{
      paddingTop:60, minHeight:'100dvh',
      display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'center', padding:'40px 24px',
      textAlign:'center',
    }}>
      {/* Icon */}
      <div style={{
        width:80, height:80, borderRadius:'50%', marginBottom:28,
        border:'1px solid rgba(201,168,76,.25)',
        background:'radial-gradient(circle,rgba(201,168,76,.07) 0%,transparent 70%)',
        display:'flex', alignItems:'center', justifyContent:'center',
        animation:'pulseRing 3s ease infinite',
      }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.5">
          <rect x="3" y="3" width="5" height="5"/><rect x="16" y="3" width="5" height="5"/>
          <rect x="3" y="16" width="5" height="5"/>
          <path d="M21 16h-3v3M18 21h3M16 16v-3h3"/>
        </svg>
      </div>

      <h2 style={{ marginBottom:10 }}>{t('scan','Scan Exhibit QR Code')}</h2>
      <p style={{ fontSize:15, color:'var(--text-dim)', maxWidth:380, marginBottom:36, lineHeight:1.7 }}>
        {t('scan_instruction','Point your camera at any QR marker near an exhibit to unlock its AR experience.')}
      </p>

      {/* Open scanner */}
      <button onClick={() => setScannerOpen(true)} style={{
        display:'inline-flex', alignItems:'center', gap:10,
        padding:'14px 32px', borderRadius:'var(--radius-lg)',
        background:'var(--gold)', border:'none',
        color:'#090c15', fontFamily:'var(--sans)', fontSize:15, fontWeight:600,
        cursor:'pointer', marginBottom:32, transition:'all .2s',
      }}
        onMouseEnter={e => { e.currentTarget.style.background='var(--gold-lt)'; e.currentTarget.style.transform='translateY(-2px)' }}
        onMouseLeave={e => { e.currentTarget.style.background='var(--gold)'; e.currentTarget.style.transform='translateY(0)' }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M23 7V1h-6M1 7V1h6M23 17v6h-6M1 17v6h6"/>
        </svg>
        Open Camera
      </button>

      {/* Tips */}
      <div style={{
        background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:'var(--radius-lg)', padding:'20px 24px', maxWidth:380,
        textAlign:'left',
      }}>
        <p style={{ fontSize:12, color:'var(--gold)', fontWeight:600, letterSpacing:1.5, textTransform:'uppercase', marginBottom:12 }}>
          Tips
        </p>
        {[
          'Hold your phone 20–40 cm from the QR marker',
          'Ensure the QR is well-lit and not obscured',
          'If camera is denied, use the manual entry below',
        ].map((tip, i) => (
          <p key={i} style={{ fontSize:13, color:'var(--text-dim)', marginBottom:6, paddingLeft:14, position:'relative' }}>
            <span style={{ position:'absolute', left:0, color:'var(--gold)' }}>·</span>
            {tip}
          </p>
        ))}
      </div>

      {/* Scanner overlay */}
      {scannerOpen && (
        <QRScanner
          onScan={handleCode}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </div>
  )
}
