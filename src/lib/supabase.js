// ─────────────────────────────────────────────────────────────────
// HISTORA — Supabase client + full API layer
// Every backend call goes through this file.
// ─────────────────────────────────────────────────────────────────
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL      = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    '❌ Missing Supabase env vars.\n' +
    'Copy .env.example → .env and fill in your project URL and anon key.'
  )
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ─────────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────────
export const Auth = {
  async signInAnonymously() {
    const { data, error } = await supabase.auth.signInAnonymously()
    if (error) throw error
    return data.user
  },

  async signInWithEmail(email, password) {
    const { data, error } = await supabase.auth.signInWithEmailAndPassword(email, password)
    if (error) throw error
    return data.user
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getUser() {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  },

  onAuthChange(callback) {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      callback(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  },

  // Check if current user has admin role (stored in app_metadata)
  async isAdmin() {
    const { data: { user } } = await supabase.auth.getUser()
    return user?.app_metadata?.role === 'admin'
  },
}

// ─────────────────────────────────────────────────────────────────
// SCENES  (Supabase Postgres — direct table reads, fast + cached)
// ─────────────────────────────────────────────────────────────────
export const Scenes = {
  async list(lang = 'en') {
    const { data, error } = await supabase
      .from('scenes')
      .select(`
        id, slug, epoch, room_number, importance,
        scene_translations!inner ( title, description, anecdotes, audio_url, lang ),
        scene_assets ( asset_type, public_url, status )
      `)
      .eq('status', 'ready')
      .eq('scene_translations.lang', lang)
      .order('importance', { ascending: false })

    if (error) throw error
    return (data || []).map(normalizeScene)
  },

  async get(sceneId, lang = 'en') {
    const { data, error } = await supabase
      .from('scenes')
      .select(`
        id, slug, epoch, room_number, importance,
        scene_translations!inner ( title, description, anecdotes, audio_url, lang ),
        scene_assets ( asset_type, public_url, status )
      `)
      .eq('id', sceneId)
      .eq('scene_translations.lang', lang)
      .single()

    if (error) throw error
    return normalizeScene(data)
  },
}

// Flatten the joined scene data into a flat object
function normalizeScene(row) {
  const t    = row.scene_translations?.[0] || row.scene_translations || {}
  const assets = row.scene_assets || []
  return {
    id:          row.id,
    slug:        row.slug,
    epoch:       row.epoch,
    roomNumber:  row.room_number,
    importance:  row.importance,
    title:       t.title       || '',
    description: t.description || '',
    anecdotes:   t.anecdotes   || [],
    audioUrl:    t.audio_url   || null,
    modelUrl:    assets.find(a => a.asset_type === 'model_3d' && a.status === 'ready')?.public_url || null,
    thumbnailUrl:assets.find(a => a.asset_type === 'image')?.public_url || null,
    videoUrl:    assets.find(a => a.asset_type === 'video')?.public_url || null,
    galleryUrls: assets.filter(a => a.asset_type === 'image').map(a => a.public_url),
  }
}

// ─────────────────────────────────────────────────────────────────
// QR CODES
// ─────────────────────────────────────────────────────────────────
export const QR = {
  // Called when visitor scans a QR — validates and increments scan count
  async validate(code) {
    const { data, error } = await supabase
      .from('qr_codes')
      .select('id, scene_id, is_active')
      .eq('code', code)
      .eq('is_active', true)
      .single()

    if (error || !data) throw new Error('QR code not found or inactive')

    // Increment scan count (fire and forget)
    supabase.rpc('increment_scan_count', { qr_id: data.id }).catch(() => {})

    return { sceneId: data.scene_id }
  },

  // Admin: generate a new QR code for a scene
  async generate(sceneId, roomPosition) {
    const { data, error } = await supabase
      .from('qr_codes')
      .insert({ scene_id: sceneId, room_position: roomPosition })
      .select()
      .single()

    if (error) throw error
    return data
  },
}

// ─────────────────────────────────────────────────────────────────
// VISIT SESSIONS  (progress tracking)
// ─────────────────────────────────────────────────────────────────
export const Sessions = {
  async create(userId, lang, deviceType) {
    const { data, error } = await supabase
      .from('visit_sessions')
      .insert({ user_id: userId, lang, device_type: deviceType })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async get(sessionId) {
    const { data, error } = await supabase
      .from('visit_sessions')
      .select('*')
      .eq('id', sessionId)
      .single()

    if (error) return null
    return data
  },

  async saveProgress(sessionId, completedScenes, totalScenes = 5) {
    const pct = Math.round((completedScenes.length / totalScenes) * 100)
    const { error } = await supabase
      .from('visit_sessions')
      .update({
        completed_scenes: completedScenes,
        completion_pct:   pct,
        last_active_at:   new Date().toISOString(),
      })
      .eq('id', sessionId)

    if (error) throw error
    return pct
  },
}

// ─────────────────────────────────────────────────────────────────
// ANALYTICS EVENTS
// ─────────────────────────────────────────────────────────────────
export const Analytics = {
  // Fire-and-forget — never blocks UI
  log(sessionId, eventType, sceneId = null, metadata = {}) {
    supabase.from('analytics_events').insert({
      session_id: sessionId,
      event_type: eventType,
      scene_id:   sceneId,
      metadata,
    }).then().catch(() => {})
  },
}

// ─────────────────────────────────────────────────────────────────
// i18n STRINGS  (UI labels stored in Supabase)
// ─────────────────────────────────────────────────────────────────
export const I18n = {
  async load(lang = 'en') {
    const { data } = await supabase
      .from('i18n')
      .select('*')
      .eq('lang', lang)
      .single()

    return data?.strings || DEFAULT_STRINGS[lang] || DEFAULT_STRINGS.en
  },
}

// Fallback strings if the i18n table isn't set up yet
const DEFAULT_STRINGS = {
  en: {
    welcome_title:   'HISTORA',
    welcome_sub:     'Give life to history through technology',
    start_visit:     'Start Your Visit',
    gallery:         'Gallery',
    map:             'Museum Map',
    scan:            'Scan QR',
    admin:           'Admin',
    back:            'Back',
    room:            'Room',
    historical_context: 'Historical Context',
    did_you_know:    'Did You Know?',
    audio_narration: 'Audio Narration',
    launch_ar:       'Launch AR',
    photo_in_ar:     'Photo in AR',
    before_after:    'Before & After',
    visit_progress:  'Visit Progress',
    complete:        '% Visit Complete',
    scan_instruction:'Point camera at exhibit QR marker',
    no_model:        '3D model processing…',
    connecting:      'Entering the museum…',
    scene_not_found: 'Scene not found.',
    qr_not_found:    'QR code not recognised. Try again.',
    welcome_back:    'Welcome back! Your progress has been restored.',
    scenes_visited:  'scenes visited',
  },
  fr: {
    welcome_title:   'HISTORA',
    welcome_sub:     'Donnez vie à l\'histoire à travers la technologie',
    start_visit:     'Commencer la visite',
    gallery:         'Galerie',
    map:             'Plan du musée',
    scan:            'Scanner',
    admin:           'Admin',
    back:            'Retour',
    room:            'Salle',
    historical_context: 'Contexte historique',
    did_you_know:    'Le saviez-vous ?',
    audio_narration: 'Narration audio',
    launch_ar:       'Lancer la RA',
    photo_in_ar:     'Photo en RA',
    before_after:    'Avant & Après',
    visit_progress:  'Progression',
    complete:        '% de visite complétée',
    scan_instruction:'Pointez la caméra vers le marqueur QR',
    no_model:        'Modèle 3D en cours de traitement…',
    connecting:      'Entrée dans le musée…',
    scene_not_found: 'Scène introuvable.',
    qr_not_found:    'Code QR non reconnu. Réessayez.',
    welcome_back:    'Bon retour ! Votre progression a été restaurée.',
    scenes_visited:  'scènes visitées',
  },
  ar: {
    welcome_title:   'هيستورا',
    welcome_sub:     'أعطِ الحياة للتاريخ من خلال التكنولوجيا',
    start_visit:     'ابدأ زيارتك',
    gallery:         'المعرض',
    map:             'خريطة المتحف',
    scan:            'مسح',
    admin:           'إدارة',
    back:            'رجوع',
    room:            'قاعة',
    historical_context: 'السياق التاريخي',
    did_you_know:    'هل تعلم؟',
    audio_narration: 'السرد الصوتي',
    launch_ar:       'تشغيل الواقع المعزز',
    photo_in_ar:     'صورة في الواقع المعزز',
    before_after:    'قبل وبعد',
    visit_progress:  'تقدم الزيارة',
    complete:        '٪ مكتملة',
    scan_instruction:'وجّه الكاميرا نحو رمز QR',
    no_model:        '…جاري معالجة النموذج ثلاثي الأبعاد',
    connecting:      '…الدخول إلى المتحف',
    scene_not_found: '.المشهد غير موجود',
    qr_not_found:    '.رمز QR غير معروف، حاول مجدداً',
    welcome_back:    '.أهلاً بعودتك! تمت استعادة تقدمك',
    scenes_visited:  'مشاهد تمت زيارتها',
  },
}
