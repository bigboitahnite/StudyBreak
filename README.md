# 🎮 StudyBreak

A school-friendly hub for browser games + an AI study assistant, with user accounts powered by Supabase.

**Live features:**
- 246+ browser 60+ browser & retro games retro games across 16 categories (.IO, action, puzzle, strategy, arcade, sports, retro)
- AI assistant (answer questions, brainstorm, explain concepts, summarize)
- User accounts & profiles (Supabase Auth)
- Score tracking per game
- Fully forkable — deploy in minutes

---

## 🚀 Quick Setup (Fork & Deploy)

### 1. Fork this repo
Click **Fork** in the top right on GitHub.

---

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project** — pick a name, set a password, choose a region
3. Once created, go to **SQL Editor → New Query**
4. Paste the contents of `supabase_schema.sql` and click **Run**
5. Go to **Settings → API** and copy:
   - `Project URL`
   - `anon public` key

---

### 3. Get an Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account and go to **API Keys**
3. Click **Create Key** and copy it

---

### 4. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your values:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ANTHROPIC_API_KEY=sk-ant-your-key
```

> ⚠️ Never commit `.env` — it's in `.gitignore` already.

---

### 5. Install & run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

### 6. Build for production

```bash
npm run build
```

Output is in `/dist` — deploy to any static host.

---

## 🌐 Deploying & Custom Domain

### Option A: Vercel (Recommended — free)

1. Go to [vercel.com](https://vercel.com) and import your forked GitHub repo
2. In **Environment Variables**, add your three `.env` values
3. Click **Deploy**
4. Go to **Settings → Domains** and add your custom domain
5. Update your domain's DNS:
   - Add a **CNAME** record: `www` → `cname.vercel-dns.com`
   - Or an **A** record for apex domain: point to Vercel's IP shown in their dashboard

### Option B: Netlify (also free)

1. Go to [netlify.com](https://netlify.com) → **Add new site → Import from Git**
2. Add environment variables in **Site Settings → Environment Variables**
3. Build command: `npm run build` | Publish directory: `dist`
4. Go to **Domain Management** → add your custom domain
5. Follow Netlify's DNS instructions

### Option C: GitHub Pages

1. Add to `vite.config.js`: `base: '/'`
2. Run `npm run build`
3. Deploy `/dist` to `gh-pages` branch using the `gh-pages` package

---

## 🔑 Supabase Auth — Enable Email Confirmations (Optional)

By default, Supabase requires email confirmation. To skip this during development:
- Go to **Supabase Dashboard → Authentication → Settings**
- Turn off **Enable email confirmations**

---

## 📁 Project Structure

```
src/
  lib/
    supabase.js      # Supabase client + auth helpers
    games.js         # Game library data
  hooks/
    useAuth.jsx      # Auth context & provider
  pages/
    Home.jsx         # Landing page
    Games.jsx        # Game browser
    GamePlayer.jsx   # In-browser game iframe player
    AIAssistant.jsx  # AI chat interface
    AuthPage.jsx     # Sign in / sign up
    Profile.jsx      # User profile & stats
  App.jsx            # Router + nav
  index.css          # Global styles
supabase_schema.sql  # Run once in Supabase SQL editor
.env.example         # Copy to .env and fill in keys
```

---

## ➕ Adding More Games

Edit `src/lib/games.js` and add an entry:

```js
{
  id: 'mygame',
  title: 'My Game',
  category: 'puzzle',        // action | puzzle | strategy | arcade | retro
  type: 'html5',             // html5 | emulated
  description: 'Short description',
  url: 'https://game-url.com',
  embed: true,
  thumbnail: '🎯',
  color: '#ff6b6b',
}
```

---

## 🛠 Tech Stack

- **Frontend**: React + Vite
- **Routing**: React Router v6
- **Auth & DB**: Supabase
- **AI**: Anthropic Claude API (claude-sonnet)
- **Styling**: Pure CSS with CSS variables
- **Fonts**: Exo 2 + JetBrains Mono (Google Fonts)
- **Deploy**: Vercel / Netlify / GitHub Pages
