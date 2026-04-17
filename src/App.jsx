import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useApp } from './lib/AppContext'
import Navbar      from './components/Navbar'
import LoadScreen  from './components/LoadScreen'
import Toast       from './components/Toast'
import Welcome     from './pages/Welcome'
import Gallery     from './pages/Gallery'
import SceneDetail from './pages/SceneDetail'
import MuseumMap   from './pages/MuseumMap'
import ScanPage    from './pages/ScanPage'
import Complete    from './pages/Complete'
import Admin       from './pages/Admin'

export default function App() {
  const { loading, loadMsg, lang } = useApp()
  const navigate = useNavigate()

  // Apply RTL / lang on boot and change
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir  = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  // Handle QR code in URL: histora.app/?code=UUID
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code   = params.get('code')
    if (code) {
      navigate(`/scan?code=${code}`, { replace: true })
    }
  }, [])

  if (loading) return <LoadScreen message={loadMsg} />

  return (
    <>
      <Navbar />
      <Toast />

      {/* Progress bar strip under navbar */}
      <ProgressStrip />

      <Routes>
        <Route path="/"        element={<Welcome />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/scene/:id" element={<SceneDetail />} />
        <Route path="/map"     element={<MuseumMap />} />
        <Route path="/scan"    element={<ScanPage />} />
        <Route path="/done"    element={<Complete />} />
        <Route path="/admin"   element={<Admin />} />
        <Route path="*"        element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

function ProgressStrip() {
  const { completionPct } = useApp()
  return (
    <div style={{
      position: 'fixed', top: 60, left: 0, right: 0, zIndex: 90,
      height: 2, background: 'var(--bg3)',
    }}>
      <div style={{
        height: '100%',
        width: `${completionPct}%`,
        background: 'linear-gradient(90deg, var(--gold), var(--gold-lt))',
        transition: 'width .7s cubic-bezier(.4,0,.2,1)',
      }} />
    </div>
  )
}
