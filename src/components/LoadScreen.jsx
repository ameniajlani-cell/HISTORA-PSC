export default function LoadScreen({ message = 'Loading…' }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'var(--bg)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 24, zIndex: 9999,
    }}>
      {/* Decorative emblem */}
      <div style={{
        width: 64, height: 64, border: '1px solid rgba(201,168,76,0.25)',
        borderRadius: '50%', display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '1.8rem',
        animation: 'pulseRing 2.5s ease infinite',
        background: 'radial-gradient(circle, rgba(201,168,76,0.07) 0%, transparent 70%)',
      }}>
        𓋹
      </div>

      {/* Spinner ring */}
      <div style={{
        width: 32, height: 32, border: '2px solid var(--border2)',
        borderTopColor: 'var(--gold)', borderRadius: '50%',
        animation: 'spin .8s linear infinite',
      }} />

      <p style={{
        fontFamily: 'var(--serif)', fontStyle: 'italic',
        fontSize: '1.05rem', color: 'var(--gold)',
      }}>
        {message}
      </p>

      <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: 2, textTransform: 'uppercase' }}>
        HISTORA · Musée El Kobba
      </p>
    </div>
  )
}
