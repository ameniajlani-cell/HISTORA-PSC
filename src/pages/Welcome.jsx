import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/AppContext'

export default function Welcome() {
  const nav = useNavigate()
  const { setLang, t } = useApp()

  function start(lang) {
    setLang(lang)
    nav('/gallery')
  }

  return (
    <div style={{ paddingTop: 60, minHeight: '100dvh' }}>

      {/* ── HERO ────────────────────────────────────────── */}
      <section style={{
        minHeight: 'calc(100dvh - 60px)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Background glow blobs */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `
            radial-gradient(ellipse 70% 60% at 15% 20%, rgba(201,168,76,.055) 0%, transparent 65%),
            radial-gradient(ellipse 50% 50% at 85% 75%, rgba(43,74,140,.07) 0%, transparent 65%)`,
        }}/>

        {/* Geometric grid watermark */}
        <svg style={{ position:'absolute',inset:0,width:'100%',height:'100%',opacity:.025 }}
             viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M48 0H0V48" fill="none" stroke="#c9a84c" strokeWidth=".6"/>
              <circle cx="0" cy="0" r="1.5" fill="#c9a84c"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#g)"/>
        </svg>

        {/* Giant background glyph */}
        <div style={{
          position: 'absolute', right: '-5vw', bottom: '-8vw',
          fontSize: '45vw', lineHeight: 1, opacity: .012,
          pointerEvents: 'none', userSelect: 'none', color: '#c9a84c',
        }}>𓂀</div>

        {/* Hero content */}
        <div style={{ position:'relative',zIndex:2,textAlign:'center',padding:'80px 24px 60px' }}>

          {/* Emblem */}
          <div className="fade-up" style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 76, height: 76, borderRadius: '50%', marginBottom: 28,
            border: '1px solid rgba(201,168,76,.28)',
            background: 'radial-gradient(circle,rgba(201,168,76,.07) 0%,transparent 70%)',
            animation: 'pulseRing 3s ease infinite',
            fontSize: '2rem',
          }}>𓋹</div>

          <p className="fade-up" style={{
            fontSize: 10, letterSpacing: 4, textTransform: 'uppercase',
            color: 'var(--gold)', fontWeight: 500, marginBottom: 18,
          }}>
            Musée El Kobba · Sousse, Tunisie
          </p>

          <h1 className="fade-up du-1" style={{
            fontFamily: 'var(--serif)', fontWeight: 300, letterSpacing: -1,
            fontSize: 'clamp(3.5rem,12vw,8rem)', color: 'var(--text-bright)',
            marginBottom: 10, lineHeight: 1,
          }}>
            HISTORA
          </h1>

          <p className="fade-up du-2" style={{
            fontFamily: 'var(--serif)', fontStyle: 'italic',
            fontSize: 'clamp(1rem,2vw,1.4rem)', color: 'var(--text-dim)',
            marginBottom: 48, maxWidth: 540, margin: '0 auto 48px',
          }}>
            « Donnez vie à l'histoire à travers la technologie »
          </p>

          {/* Language start buttons */}
          <div className="fade-up du-3" style={{ display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap',marginBottom:32 }}>
            {[
              { lang:'fr', label:'Commencer en Français', primary:true },
              { lang:'en', label:'Start in English', primary:false },
              { lang:'ar', label:'ابدأ بالعربية', primary:false },
            ].map(({ lang, label, primary }) => (
              <button key={lang} onClick={() => start(lang)} style={{
                padding: '13px 28px', borderRadius: 'var(--radius-lg)',
                fontFamily: 'var(--sans)', fontSize: 14, fontWeight: 500,
                cursor: 'pointer', border: '1px solid',
                background:   primary ? 'var(--gold)' : 'transparent',
                color:        primary ? '#090c15'     : 'var(--text-dim)',
                borderColor:  primary ? 'var(--gold)' : 'var(--border2)',
                transition:   'all .2s',
              }}
                onMouseEnter={e => {
                  if (!primary) { e.currentTarget.style.borderColor='var(--gold)'; e.currentTarget.style.color='var(--gold)' }
                  else { e.currentTarget.style.background='var(--gold-lt)' }
                }}
                onMouseLeave={e => {
                  if (!primary) { e.currentTarget.style.borderColor='var(--border2)'; e.currentTarget.style.color='var(--text-dim)' }
                  else { e.currentTarget.style.background='var(--gold)' }
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Badges */}
          <div className="fade-up du-4" style={{ display:'flex',gap:8,justifyContent:'center',flexWrap:'wrap' }}>
            {['5 Historical Scenes','AR Experience','3D Models','Audio Narrations'].map(b => (
              <span key={b} style={{
                padding:'3px 12px', borderRadius:20, fontSize:11,
                fontWeight:500, letterSpacing:.5, textTransform:'uppercase',
                background:'var(--gold-dim)', color:'var(--gold)',
                border:'1px solid rgba(201,168,76,.22)',
              }}>{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────── */}
      <section style={{
        padding: '80px 24px',
        background: 'var(--bg2)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth:1100, margin:'0 auto' }}>
          <h2 style={{ textAlign:'center', marginBottom:48 }}>How Your Visit Works</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:20 }}>
            {[
              { icon:'①', title:'Connect to WiFi',  desc:'Join the museum WiFi for the best experience.' },
              { icon:'②', title:'Scan QR Codes',    desc:'Point your camera at any QR marker near an exhibit.' },
              { icon:'③', title:'See History Live',  desc:'3D figures appear in augmented reality before you.' },
              { icon:'④', title:'Explore & Learn',  desc:'Read stories, listen to narrations, view rare photos.' },
            ].map(({ icon, title, desc }, i) => (
              <div key={i} className={`fade-up du-${i+1}`} style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:'var(--radius-lg)', padding:'28px 24px', textAlign:'center',
                transition:'border-color .2s,transform .2s',
              }}
                onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(201,168,76,.3)';e.currentTarget.style.transform='translateY(-3px)'}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.transform='translateY(0)'}}
              >
                <div style={{ fontSize:'2rem',marginBottom:12 }}>{icon}</div>
                <div style={{ fontFamily:'var(--serif)',fontSize:'1.2rem',color:'var(--text-bright)',marginBottom:8 }}>{title}</div>
                <p style={{ fontSize:14,color:'var(--text-dim)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
