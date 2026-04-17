import { useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../lib/AppContext'
import { useState } from 'react'

const s = {
  nav: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
    height: 60, display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', padding: '0 20px',
    borderBottom: '1px solid var(--border)',
    backdropFilter: 'blur(20px) saturate(1.5)',
    background: 'rgba(9,12,21,0.88)',
  },
  logo: {
    fontFamily: 'var(--serif)', fontSize: '1.4rem', fontWeight: 300,
    color: 'var(--gold)', letterSpacing: 3, cursor: 'pointer',
    lineHeight: 1,
  },
  logoSub: {
    display: 'block', fontFamily: 'var(--sans)', fontSize: 9,
    color: 'var(--text-muted)', letterSpacing: 2, marginTop: 2,
    textTransform: 'uppercase',
  },
  actions: { display: 'flex', alignItems: 'center', gap: 6 },
  langWrap: {
    display: 'flex', background: 'var(--surface)', borderRadius: 8,
    padding: 3, border: '1px solid var(--border)', gap: 2,
  },
  langBtn: (active) => ({
    padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500,
    cursor: 'pointer', border: 'none', fontFamily: 'var(--sans)',
    background: active ? 'var(--gold)' : 'transparent',
    color:      active ? '#090c15'     : 'var(--text-dim)',
    transition: 'all .15s',
  }),
  navBtn: (active) => ({
    padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
    cursor: 'pointer', border: '1px solid',
    fontFamily: 'var(--sans)', transition: 'all .15s',
    background:   active ? 'var(--gold)' : 'transparent',
    color:        active ? '#090c15'     : 'var(--text-dim)',
    borderColor:  active ? 'var(--gold)' : 'var(--border2)',
  }),
  scanBtn: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
    cursor: 'pointer', border: 'none', fontFamily: 'var(--sans)',
    background: 'var(--gold)', color: '#090c15', transition: 'all .15s',
  },
  burger: {
    display: 'none', flexDirection: 'column', gap: 4,
    cursor: 'pointer', padding: 4, background: 'none', border: 'none',
  },
  burgerLine: { width: 20, height: 1.5, background: 'var(--text-dim)', borderRadius: 2 },
}

export default function Navbar() {
  const nav      = useNavigate()
  const location = useLocation()
  const { lang, setLang, t } = useApp()
  const path = location.pathname

  return (
    <nav style={s.nav}>
      {/* Logo */}
      <div style={s.logo} onClick={() => nav('/gallery')} role="button" tabIndex={0}>
        HISTORA
        <span style={s.logoSub}>Musée El Kobba · Sousse</span>
      </div>

      <div style={s.actions}>
        {/* Language */}
        <div style={s.langWrap}>
          {['en','fr','ar'].map(l => (
            <button key={l} style={s.langBtn(lang === l)} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Nav links */}
        <button style={s.navBtn(path === '/gallery')} onClick={() => nav('/gallery')}>
          {t('gallery','Gallery')}
        </button>
        <button style={s.navBtn(path === '/map')} onClick={() => nav('/map')}>
          {t('map','Map')}
        </button>

        {/* Scan CTA */}
        <button style={s.scanBtn} onClick={() => nav('/scan')}>
          <QRIcon /> {t('scan','Scan')}
        </button>
      </div>
    </nav>
  )
}

function QRIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="5" height="5"/><rect x="16" y="3" width="5" height="5"/>
      <rect x="3" y="16" width="5" height="5"/>
      <path d="M21 16h-3v3M18 21h3M16 16v-3h3"/>
    </svg>
  )
}
