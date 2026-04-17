import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/AppContext'
import { useEffect } from 'react'

export default function Complete() {
  const nav = useNavigate()
  const { completionPct, completedScenes, logEvent } = useApp()

  useEffect(() => {
    logEvent('visit_completed', null, { pct: completionPct })
  }, [])

  return (
    <div style={{
      paddingTop:60, minHeight:'100dvh',
      display:'flex', alignItems:'center', justifyContent:'center',
    }}>
      <div style={{ textAlign:'center', padding:'60px 24px', maxWidth:560 }}>

        {/* Emblem */}
        <div style={{
          fontSize:'4rem', marginBottom:24,
          animation:'fadeUp .6s ease both',
        }}>𓋹</div>

        {/* Heading */}
        <h1 className="fade-up du-1" style={{
          fontFamily:'var(--serif)', fontWeight:300,
          fontSize:'clamp(2rem,5vw,3rem)', color:'var(--gold)', marginBottom:12,
        }}>
          Visit Complete
        </h1>

        <p className="fade-up du-2" style={{ color:'var(--text-dim)', marginBottom:36, lineHeight:1.8 }}>
          You have experienced <strong style={{ color:'var(--text-bright)' }}>{completedScenes.length}</strong> historical
          scenes at Musée El Kobba. Thank you for visiting.
        </p>

        {/* Big percentage */}
        <div className="fade-up du-2" style={{
          fontFamily:'var(--serif)', fontSize:'4rem', fontWeight:300,
          color:'var(--gold-lt)', lineHeight:1, marginBottom:8,
        }}>
          {completionPct}%
        </div>
        <p style={{ fontSize:12, color:'var(--text-muted)', marginBottom:20, textTransform:'uppercase', letterSpacing:1 }}>
          of the museum explored
        </p>

        {/* Progress bar */}
        <div className="fade-up du-3" style={{
          height:6, background:'var(--surface2)', borderRadius:3,
          maxWidth:300, margin:'0 auto 40px',
        }}>
          <div style={{
            height:'100%', borderRadius:3,
            width:`${completionPct}%`,
            background:'linear-gradient(90deg,var(--gold),var(--gold-lt))',
            transition:'width 1s ease',
          }}/>
        </div>

        {/* Scene dots */}
        {completedScenes.length > 0 && (
          <div className="fade-up du-3" style={{
            display:'flex', justifyContent:'center', gap:8, marginBottom:40,
          }}>
            {Array(5).fill(0).map((_,i) => (
              <div key={i} style={{
                width:10, height:10, borderRadius:'50%',
                background: i < completedScenes.length ? 'var(--teal)' : 'var(--surface2)',
                border: `1px solid ${i < completedScenes.length ? 'rgba(62,207,178,.5)' : 'var(--border2)'}`,
                transition:'all .3s',
              }}/>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="fade-up du-4" style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
          <button onClick={() => nav('/gallery')} style={{
            padding:'12px 28px', borderRadius:'var(--radius-lg)',
            background:'var(--gold)', border:'none',
            color:'#090c15', fontFamily:'var(--sans)', fontSize:14, fontWeight:600, cursor:'pointer',
          }}>
            Back to Gallery
          </button>
          <button onClick={() => nav('/map')} style={{
            padding:'12px 28px', borderRadius:'var(--radius-lg)',
            background:'transparent', border:'1px solid var(--border2)',
            color:'var(--text-dim)', fontFamily:'var(--sans)', fontSize:14, fontWeight:500, cursor:'pointer',
          }}>
            View Your Journey
          </button>
        </div>
      </div>
    </div>
  )
}
