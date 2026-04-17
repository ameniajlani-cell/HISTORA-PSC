import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/AppContext'
import { Scenes } from '../lib/supabase'

export default function Gallery() {
  const nav = useNavigate()
  const { lang, scenes, setScenes, completedScenes, completionPct, t } = useApp()
  const [loading, setLoading] = useState(!scenes.length)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    if (scenes.length) { setLoading(false); return }
    Scenes.list(lang)
      .then(data => { setScenes(data); setLoading(false) })
      .catch(err  => { setError(err.message); setLoading(false) })
  }, [lang])

  return (
    <div style={{ paddingTop: 60, minHeight: '100dvh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 80px' }}>

        {/* ── Header ───────────────────────────────────── */}
        <div style={{
          display: 'flex', alignItems: 'flex-start',
          justifyContent: 'space-between', flexWrap: 'wrap',
          gap: 20, marginBottom: 32,
        }}>
          <div>
            <h2 style={{ marginBottom: 6 }}>{t('gallery','Historical Scenes')}</h2>
            <p style={{ fontSize: 14, color: 'var(--text-dim)' }}>
              Select a scene to explore, or scan a QR code at the exhibit
            </p>
          </div>

          {/* Progress */}
          <div style={{ minWidth: 180 }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: 12, color: 'var(--text-dim)', marginBottom: 6,
            }}>
              <span>{t('visit_progress','Visit Progress')}</span>
              <span style={{ color: 'var(--gold)', fontWeight: 500 }}>{completionPct}%</span>
            </div>
            <div style={{ height: 4, background: 'var(--surface2)', borderRadius: 2 }}>
              <div style={{
                height: '100%', width: `${completionPct}%`,
                background: 'linear-gradient(90deg,var(--gold),var(--gold-lt))',
                borderRadius: 2, transition: 'width .6s ease',
              }}/>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              {completedScenes.length} / 5 {t('scenes_visited','scenes visited')}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{
          height: 1, marginBottom: 32,
          background: 'linear-gradient(90deg,transparent,var(--gold-dim),transparent)',
        }}/>

        {/* ── Grid ─────────────────────────────────────── */}
        {loading && <SkeletonGrid />}
        {error   && <ErrorState msg={error} />}
        {!loading && !error && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))',
            gap: 22,
          }}>
            {scenes.map((scene, i) => (
              <SceneCard
                key={scene.id}
                scene={scene}
                done={completedScenes.includes(scene.id)}
                index={i}
                onClick={() => nav(`/scene/${scene.id}`)}
              />
            ))}
            {scenes.length === 0 && (
              <p style={{ color: 'var(--text-dim)', gridColumn: '1/-1', textAlign: 'center', padding: '60px 0' }}>
                No scenes found. Add scenes in your Supabase dashboard.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Scene card ─────────────────────────────────────────────── */
function SceneCard({ scene, done, index, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className={`fade-up du-${Math.min(index + 1, 4)}`}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="button"
      tabIndex={0}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onClick()}
      style={{
        background: 'var(--surface)',
        border: `1px solid ${hovered ? 'rgba(201,168,76,.35)' : 'var(--border)'}`,
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        cursor: 'pointer',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hovered ? '0 16px 48px rgba(0,0,0,.4)' : 'none',
        transition: 'border-color .2s,transform .25s,box-shadow .25s',
      }}
    >
      {/* Thumbnail */}
      <div style={{
        aspectRatio: '16/10', background: 'var(--bg3)',
        position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {scene.thumbnailUrl ? (
          <img
            src={scene.thumbnailUrl}
            alt={scene.title}
            loading="lazy"
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              transform: hovered ? 'scale(1.06)' : 'scale(1)',
              transition: 'transform .5s ease',
            }}
          />
        ) : (
          <span style={{ fontSize: '3rem', opacity: .18 }}>𓂀</span>
        )}

        {/* Gradient overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(26,31,53,.7) 0%, transparent 55%)',
        }}/>

        {/* Room badge */}
        <div style={{
          position: 'absolute', top: 12, left: 12,
          background: 'rgba(9,12,21,.82)', border: '1px solid var(--border2)',
          borderRadius: 6, padding: '3px 10px', fontSize: 11,
          color: 'var(--gold)', backdropFilter: 'blur(8px)',
        }}>
          Room {scene.roomNumber || '?'}
        </div>

        {/* Completed tick */}
        {done && (
          <div style={{
            position: 'absolute', top: 12, right: 12,
            width: 28, height: 28, borderRadius: '50%',
            background: 'rgba(62,207,178,.15)',
            border: '1px solid rgba(62,207,178,.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, color: 'var(--teal)',
          }}>✓</div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '18px 20px 22px' }}>
        <div style={{
          fontSize: 10, fontWeight: 600, letterSpacing: 1.5,
          textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 7,
        }}>
          {scene.epoch || 'Historical Scene'}
        </div>
        <div style={{
          fontFamily: 'var(--serif)', fontSize: '1.25rem',
          color: 'var(--text-bright)', marginBottom: 8, lineHeight: 1.3,
        }}>
          {scene.title}
        </div>
        <p style={{
          fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.6,
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {scene.description}
        </p>

        {/* AR pill */}
        {scene.modelUrl && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            marginTop: 14, padding: '3px 10px', borderRadius: 20,
            background: 'var(--teal-dim)', border: '1px solid rgba(62,207,178,.2)',
            fontSize: 11, color: 'var(--teal)', fontWeight: 500,
          }}>
            <span style={{ fontSize: 9 }}>◆</span> AR Ready
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Skeleton loading grid ──────────────────────────────────── */
function SkeletonGrid() {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:22 }}>
      {Array(5).fill(0).map((_, i) => (
        <div key={i} style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          <div className="skeleton" style={{ aspectRatio:'16/10' }}/>
          <div style={{ padding:'18px 20px' }}>
            <div className="skeleton" style={{ height:10, width:'50%', borderRadius:4, marginBottom:10 }}/>
            <div className="skeleton" style={{ height:20, width:'80%', borderRadius:4, marginBottom:8 }}/>
            <div className="skeleton" style={{ height:12, width:'100%', borderRadius:4, marginBottom:4 }}/>
            <div className="skeleton" style={{ height:12, width:'65%', borderRadius:4 }}/>
          </div>
        </div>
      ))}
    </div>
  )
}

function ErrorState({ msg }) {
  return (
    <div style={{ textAlign:'center', padding:'60px 0', color:'var(--text-dim)' }}>
      <p style={{ marginBottom:8 }}>Could not load scenes.</p>
      <p style={{ fontSize:12 }}>{msg}</p>
    </div>
  )
}
