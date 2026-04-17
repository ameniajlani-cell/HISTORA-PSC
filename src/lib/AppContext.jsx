import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { Auth, Sessions, Analytics, I18n } from '../lib/supabase'

const AppContext = createContext(null)

const SESSION_KEY = 'histora_session_id'
const LANG_KEY    = 'histora_lang'

export function AppProvider({ children }) {
  const [user,     setUser]     = useState(null)
  const [session,  setSession]  = useState(null)
  const [lang,     setLangState]= useState(() => localStorage.getItem(LANG_KEY) || 'en')
  const [strings,  setStrings]  = useState({})
  const [scenes,   setScenes]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [loadMsg,  setLoadMsg]  = useState('Connecting…')

  // ── Boot sequence ─────────────────────────────────────────────
  useEffect(() => {
    boot()
  }, [])

  async function boot() {
    setLoading(true)
    setLoadMsg('Entering the museum…')

    try {
      // 1. Load i18n strings
      const s = await I18n.load(lang)
      setStrings(s)

      // 2. Auth — anonymous sign-in
      let currentUser = await Auth.getUser()
      if (!currentUser) {
        currentUser = await Auth.signInAnonymously()
      }
      setUser(currentUser)

      // 3. Resume or create visit session
      const storedId = localStorage.getItem(SESSION_KEY)
      let sess = null
      if (storedId) sess = await Sessions.get(storedId)

      if (!sess) {
        const deviceType = window.innerWidth < 768 ? 'mobile'
                         : window.innerWidth < 1024 ? 'tablet' : 'desktop'
        sess = await Sessions.create(currentUser.id, lang, deviceType)
        localStorage.setItem(SESSION_KEY, sess.id)
      }

      setSession(sess)
    } catch (err) {
      console.error('Boot error:', err)
    } finally {
      setLoading(false)
    }
  }

  // ── Language change ───────────────────────────────────────────
  const setLang = useCallback(async (newLang) => {
    setLangState(newLang)
    localStorage.setItem(LANG_KEY, newLang)
    document.documentElement.lang = newLang
    document.documentElement.dir  = newLang === 'ar' ? 'rtl' : 'ltr'
    const s = await I18n.load(newLang).catch(() => ({}))
    setStrings(s)
    setScenes([]) // force re-fetch in new lang
  }, [])

  // ── Mark a scene complete ─────────────────────────────────────
  const markComplete = useCallback(async (sceneId) => {
    if (!session) return
    const already = session.completed_scenes || []
    if (already.includes(sceneId)) return

    const updated = [...already, sceneId]
    const pct = await Sessions.saveProgress(session.id, updated)
    setSession(prev => ({
      ...prev,
      completed_scenes: updated,
      completion_pct:   pct,
    }))
    Analytics.log(session.id, 'scene_completed', sceneId)
  }, [session])

  // ── Log an analytics event ────────────────────────────────────
  const logEvent = useCallback((eventType, sceneId = null, metadata = {}) => {
    if (session?.id) Analytics.log(session.id, eventType, sceneId, metadata)
  }, [session])

  // ── Translation helper ────────────────────────────────────────
  const t = useCallback((key, fallback = key) => strings[key] || fallback, [strings])

  const value = {
    user, session, lang, strings, scenes, setScenes,
    loading, loadMsg,
    setLang, markComplete, logEvent, t,
    isComplete: (session?.completion_pct || 0) >= 100,
    completedScenes: session?.completed_scenes || [],
    completionPct:   session?.completion_pct   || 0,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
