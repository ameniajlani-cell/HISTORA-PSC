# HISTORA-PSC
c'est le repertoire pour le projet histora-psc




# HISTORA — React Frontend

Complete React + Vite frontend for the HISTORA AR museum experience.
Connected to the **Supabase** backend described in the Backend Guide.

---

## Project Structure

histora-react/
├── index.html
├── vite.config.js
├── package.json
├── vercel.json          ← SPA routing for Vercel
├── netlify.toml         ← SPA routing for Netlify
├── .env.example         ← copy to .env and fill in
└── src/
    ├── main.jsx         ← entry point
    ├── App.jsx          ← router + layout
    ├── index.css        ← design tokens, global styles
    ├── lib/
    │   ├── supabase.js  ← Supabase client + ALL API calls
    │   └── AppContext.jsx ← global state (session, lang, scenes)
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Toast.jsx
    │   ├── LoadScreen.jsx
    │   ├── ModelViewer.jsx  ← Three.js 3D viewer
    │   ├── AudioPlayer.jsx
    │   └── QRScanner.jsx    ← html5-qrcode camera scanner
    └── pages/
        ├── Welcome.jsx
        ├── Gallery.jsx
        ├── SceneDetail.jsx  ← 3D, AR, audio, anecdotes, gallery
        ├── MuseumMap.jsx
        ├── ScanPage.jsx
        ├── Complete.jsx
        └── Admin.jsx        ← login + dashboard + analytics
```

---

## Setup (5 minutes)

### 1 — Install dependencies

```bash
cd histora-react
npm install
```

### 2 — Configure Supabase

```bash
cp .env.example .env
```

Open `.env` and paste your values from
**Supabase Dashboard → Project Settings → API**:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3 — Run locally

```bash
npm run dev
# → http://localhost:3000
```

### 4 — Build for production

```bash
npm run build
# output in dist/
```

---

## Free Hosting (choose one)

### Option A — Vercel (recommended, takes 2 minutes)

1. Push this folder to a GitHub repository
2. Go to **vercel.com** → New Project → Import from GitHub
3. Framework: **Vite** (auto-detected)
4. Add environment variables:
   - `VITE_SUPABASE_URL` = your URL
   - `VITE_SUPABASE_ANON_KEY` = your key
5. Click **Deploy**

Your app is live at `https://histora-xxxx.vercel.app`

The `vercel.json` file handles SPA routing automatically.

### Option B — Netlify (also free)

1. Push to GitHub
2. **netlify.com** → Add new site → Import from Git
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add the same two environment variables in Site settings → Environment
6. Deploy

The `netlify.toml` handles SPA routing automatically.

### Option C — GitHub Pages (free, manual)

```bash
npm run build
# then push the dist/ folder to the gh-pages branch
```

> Note: GitHub Pages doesn't support SPA routing natively.
> You'll need the hash router workaround or use Vercel/Netlify instead.

---

## How it connects to Supabase

Every backend call is in `src/lib/supabase.js`. Nothing else imports
from `@supabase/supabase-js` directly — everything goes through this file.

| What happens | Which function |
|---|---|
| App loads → sign in visitor | `Auth.signInAnonymously()` |
| Gallery loads | `Scenes.list(lang)` |
| Scene opens | `Scenes.get(id, lang)` |
| QR code scanned | `QR.validate(code)` |
| Scene completed | `Sessions.saveProgress(id, scenes)` |
| Any user action | `Analytics.log(sessionId, type, ...)` |
| Admin logs in | `Auth.signInWithEmail(email, pass)` |
| Admin dashboard | Direct Supabase table queries |

---

## Pages & Routes

| Route | Page | What it does |
|---|---|---|
| `/` | Welcome | Language picker, intro |
| `/gallery` | Gallery | All 5 scenes as cards |
| `/scene/:id` | SceneDetail | 3D viewer, AR, audio, anecdotes |
| `/map` | MuseumMap | Room list + completion donut |
| `/scan` | ScanPage | Camera QR scanner |
| `/scan?code=UUID` | ScanPage | Auto-validates printed QR |
| `/done` | Complete | Thank-you + % stats |
| `/admin` | Admin | Login + dashboard |

---

## QR code flow (end-to-end)

```
1. Admin runs QR.generate(sceneId, roomPosition)
   → inserts row in qr_codes table
   → row auto-gets a UUID as its code column

2. QR encodes URL: https://your-app.vercel.app/scan?code=THE_UUID

3. Visitor scans printed QR with phone camera
   → phone opens the URL
   → ScanPage reads ?code= from URL
   → calls QR.validate(code)

4. validate() queries qr_codes WHERE code = UUID
   → returns sceneId
   → increments scan_count via Supabase RPC

5. App navigates to /scene/:sceneId
```

---

## Supabase RPC for scan count

Add this SQL function in Supabase SQL Editor so `QR.validate()` works:

```sql
CREATE OR REPLACE FUNCTION increment_scan_count(qr_id uuid)
RETURNS void AS $$
  UPDATE qr_codes SET scan_count = scan_count + 1 WHERE id = qr_id;
$$ LANGUAGE sql SECURITY DEFINER;
```

---

## Multilingual support

- Language stored in `localStorage` — persists across sessions
- `AppContext` loads i18n strings from the Supabase `i18n` table on lang change
- Falls back to built-in strings (English/French/Arabic) if the table is empty
- Arabic automatically sets `dir="rtl"` on `<html>`

---

## Checklist before museum day

- [ ] `.env` has real Supabase URL and anon key
- [ ] At least one scene with `status = 'ready'` in Supabase
- [ ] QR codes generated and printed for all rooms
- [ ] `increment_scan_count` SQL function created
- [ ] Deployed to Vercel or Netlify — get the live URL
- [ ] Tested on iPhone Safari and Android Chrome
- [ ] Camera permission allowed when QR scanner opens
- [ ] Audio plays on mobile (user must tap first due to browser policy)
- [ ] AR launches and tracks Hiro marker
- [ ] Admin email/password login works
- [ ] Supabase anonymous sign-in enabled in Auth settings
- [ ] RLS policies allow anon users to read scenes and insert analytics events
