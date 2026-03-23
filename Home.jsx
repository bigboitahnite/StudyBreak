import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import './Home.css'

export default function Home() {
  const { user, profile } = useAuth()

  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-bg">
          <div className="grid-lines" />
          <div className="hero-glow1" />
          <div className="hero-glow2" />
        </div>
        <div className="hero-content">
          {user && (
            <div className="welcome-pill fade-up">
              👋 Welcome back, <strong>{profile?.username || 'Player'}</strong>
            </div>
          )}
          <h1 className="hero-title fade-up">
            Your School's
            <br />
            <span className="gradient-text">Study Break</span>
            <br />
            Hub
          </h1>
          <p className="hero-sub fade-up">
            Play games, get AI homework help, and chat with friends.<br />
            All in one place.
          </p>
          <div className="hero-actions fade-up">
            <Link to="/games" className="btn btn-primary">Browse Games 🎮</Link>
            <Link to="/ai" className="btn btn-ghost">AI Assistant ✨</Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="features-grid">
          <Link to="/games" className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}>🎮</div>
            <h3>266+ Games</h3>
            <p>HTML5, retro, .IO, horror, rhythm — a huge library that actually loads at school.</p>
            <span className="feature-arrow">→</span>
          </Link>
          <Link to="/ai" className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(124,58,237,0.1)', color: '#a78bfa' }}>🤖</div>
            <h3>AI Assistant</h3>
            <p>Ask anything, upload documents. Get real explanations powered by Claude.</p>
            <span className="feature-arrow">→</span>
          </Link>
          <Link to="/chat" className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>💬</div>
            <h3>Live Chat</h3>
            <p>Talk with other users in real-time across #general, #games, #homework, and #random.</p>
            <span className="feature-arrow">→</span>
          </Link>
          <Link to={user ? '/profile' : '/auth'} className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>⭐</div>
            <h3>Favorites</h3>
            <p>Star your go-to games and access them instantly from your profile.</p>
            <span className="feature-arrow">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
