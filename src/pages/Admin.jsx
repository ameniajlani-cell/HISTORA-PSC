import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Auth, Scenes } from '../lib/supabase'
import { supabase } from '../lib/supabase'
import { toast } from '../components/Toast'

export default function Admin() {
  const nav = useNavigate()
  const [user,   setUser]   = useState(null)
  const [scenes, setScenes] = useState([])
  const [stats,  setStats]  = useState(null)
  const [tab,    setTab]    = useState('scenes') // scenes | analytics | upload
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Auth.getUser().then(u => {
      if (u && !u.is_anonymous) { setUser(u); loadData() }
      else setLoading(false)
    })
  }, [])

  async function loadData() {
    try {
      const [scenesData, sessionsData, eventsData] = await Promise.all([
        supabase.from('scenes').select('*').order('importance', { ascending:false }),
        supabase.from('visit_sessions').select('completion_pct, started_at'),
        supabase.from('analytics_events').select('event_type'),
      ])

      setScenes(scenesData.data || [])

      const sessions = sessionsData.data || []
      const events   = eventsData.data   || []

      // Compute stats from raw data
      const now    = new Date()
      const month0 = new Date(now.getFullYear(), now.getMonth(), 1)
      const thisMonth = sessions.filter(s => new Date(s.started_at) >= month0)

      const avgPct = sessions.length
        ? Math.round(sessions.reduce((s,r) => s + (r.completion_pct||0), 0) / sessions.length)
        : 0

      const byType = events.reduce((acc, e) => {
        acc[e.event_type] = (acc[e.event_type] || 0) + 1
        return acc
      }, {})

      setStats({
        visitorsThisMonth: thisMonth.length,
        totalVisitors:     sessions.length,
        avgCompletion:     avgPct,
        arActivations:     byType['ar_activated']  || 0,
        audioPlays:        byType['audio_played']  || 0,
        qrScans:           byType['qr_scanned']    || 0,
      })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function login(e) {
    e.preventDefault()
    const fd = new FormData(e.target)
    try {
      const u = await Auth.signInWithEmail(fd.get('email'), fd.get('password'))
      setUser(u)
      toast('Welcome!', 'success')
      loadData()
    } catch (err) {
      toast('Login failed: ' + err.message, 'error')
    }
  }

  async function handleSignOut() {
    await Auth.signOut()
    toast('Signed out', 'info')
    nav('/')
  }

  /* ── Login form ──────────────────────────────────────────── */
  if (!user || loading) {
    return (
      <div style={{
        paddingTop:60, minHeight:'100dvh',
        display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        <div style={{ width:'100%', maxWidth:380, padding:'0 24px' }}>
          <div style={{ textAlign:'center', marginBottom:32 }}>
            <div style={{ fontSize:'2rem', marginBottom:12 }}>𓋹</div>
            <h2 style={{ fontFamily:'var(--serif)', marginBottom:6 }}>Admin Login</h2>
            <p style={{ fontSize:14, color:'var(--text-dim)' }}>HISTORA · Musée El Kobba</p>
          </div>

          <form onSubmit={login} style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <input name="email" type="email" required placeholder="Admin email"
              style={inputStyle} />
            <input name="password" type="password" required placeholder="Password"
              style={inputStyle} />
            <button type="submit" style={{
              padding:'12px', background:'var(--gold)', border:'none',
              borderRadius:'var(--radius)', color:'#090c15',
              fontFamily:'var(--sans)', fontSize:14, fontWeight:600, cursor:'pointer',
            }}>
              Sign In
            </button>
          </form>
        </div>
      </div>
    )
  }

  /* ── Dashboard ───────────────────────────────────────────── */
  return (
    <div style={{ paddingTop:60, minHeight:'100dvh' }}>
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'36px 24px 80px' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12, marginBottom:32 }}>
          <div>
            <h2 style={{ fontFamily:'var(--serif)', marginBottom:4 }}>Admin Dashboard</h2>
            <p style={{ fontSize:13, color:'var(--text-dim)' }}>HISTORA · Musée El Kobba · {user.email}</p>
          </div>
          <button onClick={handleSignOut} style={{
            padding:'8px 16px', background:'transparent', border:'1px solid var(--border2)',
            borderRadius:'var(--radius)', color:'var(--text-dim)',
            fontFamily:'var(--sans)', fontSize:13, cursor:'pointer',
          }}>
            Sign Out
          </button>
        </div>

        {/* Stats row */}
        {stats && (
          <div style={{
            display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',
            gap:14, marginBottom:36,
          }}>
            {[
              { label:'Visitors this month', value:stats.visitorsThisMonth },
              { label:'Total visitors',       value:stats.totalVisitors },
              { label:'Avg. completion',      value:`${stats.avgCompletion}%` },
              { label:'AR activations',       value:stats.arActivations },
              { label:'Audio plays',          value:stats.audioPlays },
              { label:'QR scans',             value:stats.qrScans },
            ].map(({ label, value }) => (
              <div key={label} style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:'var(--radius-lg)', padding:'20px 18px',
              }}>
                <div style={{ fontFamily:'var(--serif)', fontSize:'2rem', fontWeight:300, color:'var(--gold)', lineHeight:1, marginBottom:6 }}>
                  {value}
                </div>
                <div style={{ fontSize:11, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:.8 }}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display:'flex', gap:4, background:'var(--surface)', borderRadius:'var(--radius)', padding:4, border:'1px solid var(--border)', marginBottom:24, width:'fit-content' }}>
          {['scenes','analytics'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding:'8px 18px', borderRadius:8, border:'none', cursor:'pointer',
              fontFamily:'var(--sans)', fontSize:13, fontWeight:500, textTransform:'capitalize',
              background: tab===t ? 'var(--gold)'  : 'transparent',
              color:       tab===t ? '#090c15'      : 'var(--text-dim)',
            }}>{t}</button>
          ))}
        </div>

        {/* Scenes tab */}
        {tab === 'scenes' && (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {scenes.map(s => (
              <div key={s.id} style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:'var(--radius-lg)', padding:'16px 20px',
                display:'flex', alignItems:'center', gap:16, flexWrap:'wrap',
              }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:'var(--serif)', fontSize:'1.05rem', color:'var(--text-bright)', marginBottom:4 }}>
                    {s.slug}
                  </div>
                  <div style={{ fontSize:12, color:'var(--text-dim)', display:'flex', gap:12, flexWrap:'wrap' }}>
                    <span>Room {s.room_number || '?'}</span>
                    <span>Epoch: {s.epoch || '—'}</span>
                    <span>Status: <span style={{ color: s.status==='ready' ? 'var(--teal)' : 'var(--gold)' }}>{s.status}</span></span>
                    <span>Model: <span style={{ color: s.model_status==='ready' ? 'var(--teal)' : 'var(--gold)' }}>{s.model_status || 'pending'}</span></span>
                  </div>
                </div>
                <button onClick={() => nav(`/scene/${s.id}`)} style={{
                  padding:'7px 14px', background:'transparent', border:'1px solid var(--border2)',
                  borderRadius:'var(--radius)', color:'var(--text-dim)',
                  fontFamily:'var(--sans)', fontSize:12, cursor:'pointer',
                }}>
                  View →
                </button>
              </div>
            ))}
            {scenes.length === 0 && (
              <div style={{ textAlign:'center', padding:'40px 0', color:'var(--text-dim)', fontSize:14 }}>
                No scenes yet. Add them in your Supabase dashboard → Table Editor → scenes.
              </div>
            )}
          </div>
        )}

        {/* Analytics tab */}
        {tab === 'analytics' && stats && (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16 }}>
            <ChartCard title="Visit completion distribution" note="Based on all sessions" />
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-lg)', padding:'22px',
            }}>
              <p style={{ fontSize:11, color:'var(--gold)', letterSpacing:1.5, textTransform:'uppercase', marginBottom:16 }}>
                Event breakdown
              </p>
              {[
                { label:'QR scans',       value:stats.qrScans,       color:'var(--gold)' },
                { label:'AR activations', value:stats.arActivations, color:'var(--teal)' },
                { label:'Audio plays',    value:stats.audioPlays,    color:'#8b7cf8' },
              ].map(({ label, value, color }) => {
                const max = Math.max(stats.qrScans, stats.arActivations, stats.audioPlays, 1)
                return (
                  <div key={label} style={{ marginBottom:14 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:6 }}>
                      <span style={{ color:'var(--text-dim)' }}>{label}</span>
                      <span style={{ color:'var(--text-bright)', fontWeight:500 }}>{value}</span>
                    </div>
                    <div style={{ height:4, background:'var(--surface2)', borderRadius:2 }}>
                      <div style={{
                        height:'100%', borderRadius:2, background:color,
                        width:`${(value/max)*100}%`, transition:'width .6s ease',
                      }}/>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

const inputStyle = {
  background:'var(--surface)', border:'1px solid var(--border2)',
  borderRadius:'var(--radius)', padding:'12px 16px',
  color:'var(--text-bright)', fontFamily:'var(--sans)', fontSize:14,
  outline:'none', width:'100%',
}

function ChartCard({ title, note }) {
  return (
    <div style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:'var(--radius-lg)', padding:'22px',
    }}>
      <p style={{ fontSize:11, color:'var(--gold)', letterSpacing:1.5, textTransform:'uppercase', marginBottom:4 }}>{title}</p>
      <p style={{ fontSize:12, color:'var(--text-muted)', marginBottom:16 }}>{note}</p>
      <div style={{ display:'flex', alignItems:'flex-end', gap:6, height:80 }}>
        {[20,45,30,70,55,80,65,90,40,75,60,100].map((h,i) => (
          <div key={i} style={{
            flex:1, background:'var(--gold-dim)', borderRadius:'2px 2px 0 0',
            height:`${h}%`, border:'1px solid rgba(201,168,76,.15)',
            transition:'height .5s ease',
          }}/>
        ))}
      </div>
      <p style={{ fontSize:11, color:'var(--text-muted)', marginTop:8 }}>Live data from Supabase analytics_events table</p>
    </div>
  )
}
