import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../lib/AppContext'
import { Scenes } from '../lib/supabase'
import ModelViewer from '../components/ModelViewer'
import AudioPlayer from '../components/AudioPlayer'
import { toast } from '../components/Toast'
export default function SceneDetail() {
  const { id }  = useParams()
  const nav      = useNavigate()
  const { lang, markComplete, logEvent, completedScenes, t } = useApp()
  const [scene,   setScene]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [arOpen,  setArOpen]  = useState(false)
  const [lightbox, setLightbox] = useState(null) // null or image URL
  const completedRef = useRef(false)

  useEffect(() => {
    setLoading(true)
    Scenes.get(id, lang)
      .then(async s => {
        setScene(s)
        setLoading(false)
        logEvent('scene_viewed', s.id, { lang })
        if (!completedRef.current && !completedScenes.includes(s.id)) {
          completedRef.current = true
          await markComplete(s.id)
        }
      })
      .catch(err => {
        setLoading(false)
        toast(t('scene_not_found', 'Scene not found.'), 'error')
        console.error(err)
      })
  }, [id, lang])

  if (loading) return <SceneDetailSkeleton />
  if (!scene)  return (
    <div style={{ paddingTop:100, textAlign:'center' }}>
      <p style={{ color:'var(--text-dim)', marginBottom:20 }}>Scene not found.</p>
      <BackBtn onClick={() => nav('/gallery')} />
    </div>
  )

  return (
    <div style={{ paddingTop: 60, minHeight: '100dvh' }}>

      {/* ── Hero banner ──────────────────────────────── */}
      <div style={{
        height: 'clamp(260px,38vh,420px)', position:'relative',
        overflow:'hidden', display:'flex', alignItems:'flex-end',
        background:'var(--bg3)',
      }}>
        {scene.thumbnailUrl && (
          <img src={scene.thumbnailUrl} alt={scene.title} style={{
            position:'absolute', inset:0, width:'100%', height:'100%',
            objectFit:'cover', opacity:.45,
          }}/>
        )}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(to top, var(--bg) 0%, rgba(9,12,21,.4) 60%, transparent 100%)',
        }}/>
        <div style={{ position:'relative', zIndex:2, padding:'28px 32px', width:'100%' }}>
          <BackBtn onClick={() => nav('/gallery')} />
          <Pill style={{ marginTop:14, marginBottom:10 }}>{scene.epoch || 'Historical Scene'}</Pill>
          <h1 style={{ fontFamily:'var(--serif)', fontWeight:300, color:'var(--text-bright)', marginBottom:6 }}>
            {scene.title}
          </h1>
          <p style={{ fontSize:13, color:'var(--text-dim)' }}>
            Room {scene.roomNumber || '?'} · Musée El Kobba, Sousse
          </p>
        </div>
      </div>

      {/* ── Content ──────────────────────────────────── */}
      <div style={{ maxWidth:860, margin:'0 auto', padding:'40px 24px 100px' }}>

        {/* 3D VIEWER */}
        <SectionLabel>3D Model</SectionLabel>
        <div style={{ marginBottom:32 }}>
          <ModelViewer modelUrl={scene.modelUrl} />
        </div>

        {/* AR + PHOTO BUTTONS */}
        {scene.modelUrl && (
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:40 }}>
            <ActionBtn
              primary
              icon={<CubeIcon />}
              onClick={() => {
                logEvent('ar_activated', scene.id)
                setArOpen(true)
              }}
            >
              {t('launch_ar','Launch AR')}
            </ActionBtn>
            <ActionBtn icon={<CameraIcon />} onClick={() => toast('Take a screenshot after the AR loads!','info')}>
              {t('photo_in_ar','Photo in AR')}
            </ActionBtn>
          </div>
        )}

        {/* AUDIO PLAYER */}
        {scene.audioUrl && (
          <>
            <SectionLabel>{t('audio_narration','Audio Narration')}</SectionLabel>
            <div style={{ marginBottom:36 }}>
              <AudioPlayer
                src={scene.audioUrl}
                label={`${scene.epoch || 'Narration'} — ${scene.title}`}
                onPlay={() => logEvent('audio_played', scene.id, { lang })}
              />
            </div>
          </>
        )}

        {/* DESCRIPTION */}
        <SectionLabel>{t('historical_context','Historical Context')}</SectionLabel>
        <p style={{ fontSize:'1.05rem', lineHeight:1.85, color:'var(--text)', marginBottom:36 }}>
          {scene.description}
        </p>

        {/* ANECDOTES */}
        {scene.anecdotes?.length > 0 && (
          <>
            <SectionLabel>{t('did_you_know','Did You Know?')}</SectionLabel>
            <div style={{ marginBottom:36, display:'flex', flexDirection:'column', gap:10 }}>
              {scene.anecdotes.map((a, i) => (
                <div key={i} style={{
                  fontFamily:'var(--serif)', fontStyle:'italic',
                  fontSize:'1.05rem', lineHeight:1.75, color:'var(--text)',
                  background:'var(--surface)', borderRadius:'0 var(--radius) var(--radius) 0',
                  borderLeft:'3px solid var(--gold)', padding:'14px 20px',
                }}>
                  "{a}"
                </div>
              ))}
            </div>
          </>
        )}

        {/* PHOTO GALLERY */}
        {scene.galleryUrls?.length > 0 && (
          <>
            <SectionLabel>{t('before_after','Before & After')}</SectionLabel>
            <div style={{
              display:'grid',
              gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',
              gap:12, marginBottom:40,
            }}>
              {scene.galleryUrls.map((url, i) => (
                <GalleryItem key={i} url={url} label={i === 0 ? 'Before' : i === 1 ? 'After' : null}
                  onClick={() => setLightbox(url)} />
              ))}
            </div>
          </>
        )}

        {/* VIDEO */}
        {scene.videoUrl && (
          <>
            <SectionLabel>Animated Scene</SectionLabel>
            <video
              src={scene.videoUrl} controls
              style={{ width:'100%', borderRadius:'var(--radius-lg)', marginBottom:36 }}
            />
          </>
        )}

      </div>

      {/* ── AR Overlay ───────────────────────────────── */}
      {arOpen && <AROverlay modelUrl={scene.modelUrl} onClose={() => setArOpen(false)} />}

      {/* ── Lightbox ─────────────────────────────────── */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position:'fixed', inset:0, background:'rgba(0,0,0,.95)', zIndex:900,
            display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:12,
          }}
        >
          <img src={lightbox} alt="" style={{ maxWidth:'92vw', maxHeight:'82vh', objectFit:'contain', borderRadius:'var(--radius)' }}/>
          <p style={{ fontSize:12, color:'var(--text-muted)' }}>Click anywhere to close</p>
        </div>
      )}
    </div>
  )
}

/* ── AR Overlay using AR.js in a blob iframe ─────────────────── */
function AROverlay({ modelUrl, onClose }) {
  const iframeRef = useRef(null)

  // Expose close function to iframe
  useEffect(() => {
    window.__histora_closeAR = onClose
    return () => { delete window.__histora_closeAR }
  }, [onClose])

  const arHtml = `<!DOCTYPE html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;overflow:hidden;background:#000}
  #ui{position:fixed;top:0;left:0;right:0;z-index:9999;display:flex;justify-content:space-between;align-items:center;padding:14px 18px}
  #close-btn{background:rgba(0,0,0,.75);color:#c9a84c;border:1px solid rgba(201,168,76,.3);padding:9px 16px;border-radius:8px;font-size:13px;cursor:pointer;font-family:sans-serif;backdrop-filter:blur(8px)}
  #hint{background:rgba(0,0,0,.6);color:#bcc5e4;padding:8px 16px;border-radius:20px;font-size:12px;font-family:sans-serif;backdrop-filter:blur(8px)}
</style>
<script src="https://aframe.io/releases/1.4.0/aframe.min.js"><\/script>
<script src="https://raw.githack.com/AR-js-org/AR.js/master/aframe/build/aframe-ar.js"><\/script>
</head><body>
<div id="ui">
  <button id="close-btn" onclick="window.parent.__histora_closeAR()">✕ Exit AR</button>
  <div id="hint">Point at HISTORA Hiro marker</div>
</div>
<a-scene embedded arjs="sourceType:webcam;debugUIEnabled:false;" vr-mode-ui="enabled:false" renderer="logarithmicDepthBuffer:true;">
  <a-assets>
    <a-asset-item id="m" src="${modelUrl}"></a-asset-item>
  </a-assets>
  <a-marker preset="hiro">
    <a-entity gltf-model="#m" scale="0.5 0.5 0.5" position="0 0 0"
      animation="property:rotation;to:0 360 0;dur:9000;loop:true;easing:linear">
    </a-entity>
  </a-marker>
  <a-entity camera></a-entity>
</a-scene>
</body></html>`

  const blob    = new Blob([arHtml], { type:'text/html' })
  const blobUrl = URL.createObjectURL(blob)

  useEffect(() => () => URL.revokeObjectURL(blobUrl), [blobUrl])

  return (
    <div style={{ position:'fixed', inset:0, zIndex:800 }}>
      <iframe
        ref={iframeRef}
        src={blobUrl}
        style={{ width:'100%', height:'100%', border:'none' }}
        allow="camera;fullscreen"
        allowFullScreen
      />
    </div>
  )
}

/* ── Gallery item ────────────────────────────────────────────── */
function GalleryItem({ url, label, onClick }) {
  const [h, setH] = useState(false)
  return (
    <div onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ aspectRatio:'4/3', borderRadius:'var(--radius)', overflow:'hidden',
               cursor:'pointer', position:'relative' }}>
      <img src={url} alt={label || ''} style={{
        width:'100%', height:'100%', objectFit:'cover',
        transform: h ? 'scale(1.06)' : 'scale(1)', transition:'transform .4s ease',
      }}/>
      {label && (
        <div style={{
          position:'absolute', bottom:8, left:8,
          background:'rgba(9,12,21,.78)', padding:'3px 9px',
          borderRadius:4, fontSize:11, color:'var(--gold)', backdropFilter:'blur(4px)',
        }}>{label}</div>
      )}
    </div>
  )
}

/* ── Tiny shared components ──────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <p style={{
      fontSize:10, fontWeight:600, letterSpacing:2.5,
      textTransform:'uppercase', color:'var(--gold)', marginBottom:14,
    }}>{children}</p>
  )
}

function Pill({ children, style }) {
  return (
    <span style={{
      display:'inline-block', padding:'3px 12px', borderRadius:20,
      background:'var(--gold-dim)', color:'var(--gold)',
      border:'1px solid rgba(201,168,76,.22)', fontSize:11, fontWeight:500,
      letterSpacing:.5, textTransform:'uppercase', ...style,
    }}>{children}</span>
  )
}

function BackBtn({ onClick }) {
  return (
    <button onClick={onClick} style={{
      display:'inline-flex', alignItems:'center', gap:6,
      background:'rgba(9,12,21,.7)', border:'1px solid var(--border2)',
      borderRadius:8, padding:'7px 14px', color:'var(--text-dim)',
      cursor:'pointer', fontSize:13, fontFamily:'var(--sans)',
      backdropFilter:'blur(8px)',
    }}>
      ← Back
    </button>
  )
}

function ActionBtn({ children, onClick, primary, icon }) {
  const [h, setH] = useState(false)
  return (
    <button onClick={onClick}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        display:'inline-flex', alignItems:'center', gap:8,
        padding:'11px 22px', borderRadius:'var(--radius)',
        fontFamily:'var(--sans)', fontSize:14, fontWeight:500,
        cursor:'pointer', border:'1px solid',
        background:   primary ? (h ? 'var(--gold-lt)' : 'var(--gold)') : (h ? 'var(--gold-glow)' : 'transparent'),
        color:        primary ? '#090c15'     : (h ? 'var(--gold)' : 'var(--text-dim)'),
        borderColor:  primary ? (h ? 'var(--gold-lt)' : 'var(--gold)') : (h ? 'var(--gold)' : 'var(--border2)'),
        transform:    h ? 'translateY(-1px)' : 'none',
        transition:   'all .18s',
      }}
    >
      {icon}{children}
    </button>
  )
}

function CubeIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 9l10-7 10 7M2 9v13l10 7 10-7V9"/></svg>
}
function CameraIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="13" r="4"/><path d="M5 7H3a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2l-2-3H9L7 7H5z"/></svg>
}

/* ── Skeleton ────────────────────────────────────────────────── */
function SceneDetailSkeleton() {
  return (
    <div style={{ paddingTop:60 }}>
      <div className="skeleton" style={{ height:'38vh' }}/>
      <div style={{ maxWidth:860, margin:'0 auto', padding:'40px 24px' }}>
        <div className="skeleton" style={{ height:12, width:'12%', borderRadius:4, marginBottom:12 }}/>
        <div className="skeleton" style={{ aspectRatio:'16/9', borderRadius:'var(--radius-lg)', marginBottom:28 }}/>
        <div className="skeleton" style={{ height:12, width:'15%', borderRadius:4, marginBottom:12 }}/>
        <div className="skeleton" style={{ height:64, borderRadius:'var(--radius)', marginBottom:28 }}/>
        <div className="skeleton" style={{ height:12, width:'20%', borderRadius:4, marginBottom:12 }}/>
        {[100,85,90,70].map((w,i) => (
          <div key={i} className="skeleton" style={{ height:14, width:`${w}%`, borderRadius:4, marginBottom:8 }}/>
        ))}
      </div>
    </div>
  )
}
