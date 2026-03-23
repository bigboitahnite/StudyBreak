import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { signOut } from './lib/supabase'
import Home from './pages/Home'
import Games from './pages/Games'
import GamePlayer from './pages/GamePlayer'
import AIAssistant from './pages/AIAssistant'
import Chat from './pages/Chat'
import AuthPage from './pages/AuthPage'
import Profile from './pages/Profile'
import './index.css'

function Nav() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <nav className="nav">
      <NavLink to="/" className="nav-logo">
        <span className="logo-icon">🎮</span>
        <span className="logo-text">StudyBreak</span>
      </NavLink>
      <div className="nav-links">
        <NavLink to="/games" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Games
        </NavLink>
        <NavLink to="/ai" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          AI Assistant
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Chat
        </NavLink>
        {user ? (
          <div className="nav-user">
            <NavLink to="/profile" className="nav-avatar">
              {profile?.username?.[0]?.toUpperCase() || '?'}
            </NavLink>
            <button className="nav-signout" onClick={handleSignOut}>Sign Out</button>
          </div>
        ) : (
          <NavLink to="/auth" className="nav-cta">Sign In</NavLink>
        )}
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/games" element={<Games />} />
          <Route path="/games/:gameId" element={<GamePlayer />} />
          <Route path="/ai" element={<AIAssistant />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
