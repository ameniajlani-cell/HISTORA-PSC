import { useRef, useState, useEffect } from 'react'

export default function AudioPlayer({ src, label = 'Audio Narration', onPlay }) {
  const audioRef  = useRef(null)
  const [playing, setPlaying]   = useState(false)
  const [pct,     setPct]       = useState(0)
  const [current, setCurrent]   = useState(0)
  const [duration, setDuration] = useState(0)
  const loggedRef = useRef(false)

  useEffect(() => () => audioRef.current?.pause(), [])

  const fmt = s => {
    const m = Math.floor(s / 60), sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2,'0')}`
  }

  function toggle() {
    const a = audioRef.current
    if (!a) return
    if (playing) { a.pause(); setPlaying(false) }
    else {
      a.play()
      setPlaying(true)
      if (!loggedRef.current) { onPlay?.(); loggedRef.current = true }
    }
  }

  function onTimeUpdate() {
    const a = audioRef.current
    if (!a) return
    setCurrent(a.currentTime)
    setPct((a.currentTime / a.duration) * 100 || 0)
  }

  function seek(e) {
    const a   = audioRef.current
    const bar = e.currentTarget
    const p   = (e.clientX - bar.getBoundingClientRect().left) / bar.offsetWidth
    a.currentTime = p * a.duration
  }

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '14px 18px',
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      {/* Play/Pause */}
      <button onClick={toggle} style={{
        width: 44, height: 44, borderRadius: '50%', border: 'none',
        background: 'var(--gold)', cursor: 'pointer', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'transform .15s',
      }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        {playing
          ? <svg width="16" height="16" viewBox="0 0 24 24" fill="#090c15"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
          : <svg width="16" height="16" viewBox="0 0 24 24" fill="#090c15"><polygon points="5,3 19,12 5,21"/></svg>
        }
      </button>

      {/* Info + progress */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-bright)', marginBottom: 6 }}>
          {label}
        </div>
        <div
          onClick={seek}
          style={{
            height: 4, background: 'var(--surface2)', borderRadius: 2,
            cursor: 'pointer', position: 'relative',
          }}
        >
          <div style={{
            height: '100%', width: `${pct}%`, background: 'var(--gold)',
            borderRadius: 2, transition: 'width .1s linear',
          }}/>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
          {fmt(current)} / {fmt(duration)}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={e => setDuration(e.target.duration)}
        onEnded={() => setPlaying(false)}
      />
    </div>
  )
}
