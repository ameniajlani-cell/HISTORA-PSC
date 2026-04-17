import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/AppContext'
import { Scenes } from '../lib/supabase'

export default function MuseumMap() {
  const nav = useNavigate()
  const { lang, scenes, setScenes, completedScenes, completionPct, t } = useApp()

  useEffect(() => {
    if (!scenes.length) {
      Scenes.list(lang).then(setScenes).catch(console.error)
    }
  }, [lang])

  const total = scenes.length || 5

  return (
    <div style={{ paddingTop:60, minHeight:'100dvh' }}>
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'40px 24px 80px' }}>

        <h2 style={{ marginBottom:6 }}>{t('map','Museum Map')}</h2>
        <p style={{ fontSize:14, color:'var(--text-dim)', marginBottom:36 }}>
          Track your journey through all {total} historical scenes
        </p>

        <div style={{
          display:'grid',
          gridTemplateColumns:'1fr 280px',
          gap:28, alignItems:'start',
        }}>

          {/* ── Scene list ─────────────────────────────── */}
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {scenes.map((scene, i) => {
              const done = completedScenes.includes(scene.id)
              return (
                <div key={scene.id}
                  onClick={() => nav(`/scene/${scene.id}`)}
                  style={{
                    background:'var(--surface)', border:`1px solid ${done ? 'rgba(62,207,178,.3)' : 'var(--border)'}`,
                    borderRadius:'var(--radius-lg)', padding:'16px 20px',
                    display:'flex', alignItems:'center', gap:16,
                    cursor:'pointer', transition:'all .2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(201,168,76,.3)'; e.currentTarget.style.transform='translateX(4px)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor=done?'rgba(62,207,178,.3)':'var(--border)'; e.currentTarget.style.transform='translateX(0)' }}
                >
                  {/* Room circle */}
                  <div style={{
                    width:44, height:44, borderRadius:'50%', flexShrink:0,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:13, fontWeight:600,
                    background: done ? 'rgba(62,207,178,.1)' : 'var(--surface2)',
                    border: `1px solid ${done ? 'rgba(62,207,178,.4)' : 'var(--border2)'}`,
                    color: done ? 'var(--teal)' : 'var(--text-dim)',
                  }}>
                    {done ? '✓' : scene.roomNumber || i+1}
                  </div>

                  {/* Info */}
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:10, color:'var(--gold)', letterSpacing:1.5, textTransform:'uppercase', marginBottom:3 }}>
                      {t('room','Room')} {scene.roomNumber || i+1} · {scene.epoch}
                    </div>
                    <div style={{ fontFamily:'var(--serif)', fontSize:'1.1rem', color:'var(--text-bright)' }}>
                      {scene.title}
                    </div>
                  </div>

                  {/* Status */}
                  <div style={{ fontSize:12, color: done ? 'var(--teal)' : 'var(--text-muted)', flexShrink:0 }}>
                    {done ? 'Visited' : 'Not visited'}
                  </div>

                  {/* Arrow */}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </div>
              )
            })}
            {scenes.length === 0 && (
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {Array(5).fill(0).map((_,i) => (
                  <div key={i} className="skeleton" style={{ height:80, borderRadius:'var(--radius-lg)' }}/>
                ))}
              </div>
            )}
          </div>

          {/* ── Stats sidebar ──────────────────────────── */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

            {/* Completion donut */}
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-lg)', padding:'24px',
              textAlign:'center',
            }}>
              <DonutChart pct={completionPct} />
              <div style={{ fontFamily:'var(--serif)', fontSize:'2rem', color:'var(--gold)', marginTop:12 }}>
                {completionPct}%
              </div>
              <div style={{ fontSize:12, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:1, marginTop:4 }}>
                {t('visit_progress','Visit Complete')}
              </div>
              <div style={{ fontSize:13, color:'var(--text-dim)', marginTop:10 }}>
                {completedScenes.length} of {total} scenes visited
              </div>
              <div style={{ height:4, background:'var(--surface2)', borderRadius:2, marginTop:14 }}>
                <div style={{
                  height:'100%', width:`${completionPct}%`,
                  background:'linear-gradient(90deg,var(--gold),var(--gold-lt))',
                  borderRadius:2, transition:'width .6s ease',
                }}/>
              </div>
            </div>

            {/* Scan CTA */}
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-lg)', padding:'20px',
            }}>
              <p style={{ fontSize:13, color:'var(--text-dim)', marginBottom:14, lineHeight:1.6 }}>
                <strong style={{ color:'var(--text-bright)' }}>Tip:</strong> Scan QR codes
                at each exhibit to unlock the full AR experience.
              </p>
              <button onClick={() => nav('/scan')} style={{
                width:'100%', padding:'11px 0',
                background:'var(--gold)', border:'none', borderRadius:'var(--radius)',
                color:'#090c15', fontFamily:'var(--sans)', fontSize:14, fontWeight:600,
                cursor:'pointer', transition:'background .2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background='var(--gold-lt)'}
                onMouseLeave={e => e.currentTarget.style.background='var(--gold)'}
              >
                {t('scan','Scan QR Code')}
              </button>
            </div>

            {completionPct === 100 && (
              <div style={{
                background:'rgba(62,207,178,.08)', border:'1px solid rgba(62,207,178,.25)',
                borderRadius:'var(--radius-lg)', padding:'20px', textAlign:'center',
              }}>
                <div style={{ fontSize:'1.8rem', marginBottom:8 }}>🎉</div>
                <div style={{ fontFamily:'var(--serif)', fontSize:'1.1rem', color:'var(--teal)', marginBottom:8 }}>
                  Visit Complete!
                </div>
                <button onClick={() => nav('/done')} style={{
                  background:'var(--teal)', border:'none', borderRadius:'var(--radius)',
                  padding:'9px 18px', color:'#090c15', fontFamily:'var(--sans)',
                  fontSize:13, fontWeight:600, cursor:'pointer',
                }}>
                  View Summary
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Simple SVG donut ────────────────────────────────────────── */
function DonutChart({ pct }) {
  const r = 44, cx = 52, cy = 52
  const circ = 2 * Math.PI * r
  const dash  = (pct / 100) * circ
  return (
    <svg viewBox="0 0 104 104" width={96} height={96} style={{ margin:'0 auto', display:'block' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--surface2)" strokeWidth={8}/>
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke="var(--gold)" strokeWidth={8}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition:'stroke-dasharray .8s ease' }}
      />
    </svg>
  )
}
